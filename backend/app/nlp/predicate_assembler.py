import re

def convert_value(text: str, _type: str):
    """Normalize extracted text into the correct primitive."""
    text = text.lower().replace(",", "")
    
    # Handle boolean shortcuts
    if _type == "court_records":
        if "no" in text or "false" in text or "0" in text or "clean" in text:
            return False
        return True
    
    # Currency shortcuts
    multiply = 1
    if "k" in text:
        multiply = 1000
    elif "lakh" in text:
        multiply = 100000
        
    num_str = re.sub(r"[^\d\.]", "", text)
    if not num_str:
        return False if _type == "court_records" else 0
        
    val = float(num_str) * multiply
    
    if _type in ["platform_rating"]:
        return float(val)
    return int(val)

def assemble_predicates(doc):
    predicates = []
    
    logic_op = "AND"
    
    # We will slice the document into chunks separated by LOGIC items or multiple credentials
    # For now, simple state machine:
    active_cred = None
    active_op = None
    active_val = None
    
    slots_filled = 0
    total_slots_needed = 0
    
    def emit():
        nonlocal active_cred, active_op, active_val, slots_filled, total_slots_needed
        if active_cred:
            total_slots_needed += 2
            slots_filled += 1
            if active_op: slots_filled += 0.5
            if active_val is not None: slots_filled += 0.5
            
            val_to_use = active_val if active_val is not None else ("False" if active_cred == "court_records" else "0")
            op_to_use = active_op if active_op else ("eq" if active_cred == "court_records" else "gte")
            
            predicates.append({
                "credential_type": active_cred,
                "operator": op_to_use,
                "value": convert_value(val_to_use, active_cred)
            })
        active_cred = None
        active_op = None
        active_val = None

    for ent in doc.ents:
        if ent.label_ == "LOGIC":
            logic_op = ent.ent_id_
            emit()
            
        elif ent.label_ == "CREDENTIAL_TYPE":
            if active_cred: emit()
            active_cred = ent.ent_id_
            
        elif ent.label_ == "OPERATOR":
            if active_op and active_cred: emit()
            active_op = ent.ent_id_
            
        elif ent.label_ in ["CURRENCY_VALUE", "CARDINAL"]:
            val_text = ent.text
            if ent.end < len(doc) and doc[ent.end].lower_ in ["k", "lakh", "lakhs", "m"]:
                val_text += doc[ent.end].lower_
            active_val = val_text
            # If we hit a value, we don't emit immediately, wait for logic or end

    # Look for negative tokens independently
    for token in doc:
        if token.lower_ == "no":
            if active_val is None:
                active_val = "False"
            if active_op is None:
                active_op = "eq"

    emit()

    confidence = (slots_filled / max(total_slots_needed, 1)) if predicates else 0.0
    confidence = min(confidence, 1.0)
    if not predicates: confidence = 0.0

    return {
        "logic": logic_op,
        "predicates": predicates,
        "confidence": confidence
    }
