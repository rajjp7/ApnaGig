import spacy
from spacy.pipeline import EntityRuler

def get_spacy_model():
    nlp = spacy.load("en_core_web_sm")
    
    # We add an EntityRuler before the 'ner' component to prioritize our deterministic rules.
    ruler = nlp.add_pipe("entity_ruler", before="ner")
    
    patterns = [
        # CREDENTIAL_TYPE patterns
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "income"}], "id": "income"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": {"IN": ["salary", "earnings", "earned", "earns", "earn"]}}], "id": "income"},
        
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "platform"}, {"LOWER": "rating"}], "id": "platform_rating"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "rating"}], "id": "platform_rating"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "stars"}], "id": "platform_rating"},

        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "eshram"}, {"LOWER": "vintage"}], "id": "eshram_vintage"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "eshram"}], "id": "eshram_vintage"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "vintage"}], "id": "eshram_vintage"},

        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "court"}, {"LOWER": "records"}], "id": "court_records"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "court"}], "id": "court_records"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "criminal"}, {"LOWER": "records"}], "id": "court_records"},

        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "cibil"}], "id": "cibil"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "cibil"}, {"LOWER": "score"}], "id": "cibil"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "score"}], "id": "cibil"},

        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "parivahan"}], "id": "parivahan"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "challans"}], "id": "parivahan"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "challan"}], "id": "parivahan"},

        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "epfo"}], "id": "epfo"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "pf"}], "id": "epfo"},
        {"label": "CREDENTIAL_TYPE", "pattern": [{"LOWER": "provident"}, {"LOWER": "fund"}], "id": "epfo"},

        # OPERATOR patterns
        {"label": "OPERATOR", "pattern": [{"LOWER": {"IN": ["above", "over", "minimum", "min", "exceeds", "minimum"]}}], "id": "gte"},
        {"label": "OPERATOR", "pattern": [{"LOWER": "more"}, {"LOWER": "than"}], "id": "gte"},
        {"label": "OPERATOR", "pattern": [{"LOWER": "at"}, {"LOWER": "least"}], "id": "gte"},
        {"label": "OPERATOR", "pattern": [{"LOWER": "greater"}, {"LOWER": "than"}], "id": "gte"},

        {"label": "OPERATOR", "pattern": [{"LOWER": {"IN": ["below", "under", "maximum", "max"]}}], "id": "lte"},
        {"label": "OPERATOR", "pattern": [{"LOWER": "less"}, {"LOWER": "than"}], "id": "lte"},
        {"label": "OPERATOR", "pattern": [{"LOWER": "at"}, {"LOWER": "most"}], "id": "lte"},

        {"label": "OPERATOR", "pattern": [{"LOWER": {"IN": ["exactly", "equal", "is"]}}], "id": "eq"},
        {"label": "OPERATOR", "pattern": [{"LOWER": "no"}], "id": "eq"}, # Useful for "no court records" i.e. eq False

        # CURRENCY_VALUE / NUMERIC patterns - utilizing Spacy's token matching more dynamically
        {"label": "CURRENCY_VALUE", "pattern": [{"TEXT": {"REGEX": "^[₹$€]?\d+(?:,\d+)*(?:\.\d+)?(?:k|K|m|M|lakhs?|Lakhs?)?$"}}]},
        {"label": "CURRENCY_VALUE", "pattern": [{"TEXT": {"REGEX": "^\d+(?:,\d+)*(?:\.\d+)?$"}}, {"LOWER": {"IN": ["k", "lakh", "lakhs", "m"]}}]},
        {"label": "CURRENCY_VALUE", "pattern": [{"LOWER": "₹"}, {"TEXT": {"REGEX": "^\d+(?:,\d+)*(?:\.\d+)?$"}}]},
        {"label": "CURRENCY_VALUE", "pattern": [{"TEXT": {"REGEX": "^[₹$€]\d+(?:,\d+)*(?:\.\d+)?$"}}]},
        {"label": "CURRENCY_VALUE", "pattern": [{"LOWER": "rs"}, {"TEXT": {"REGEX": "^\d+(?:,\d+)*(?:\.\d+)?$"}}]},
        {"label": "CURRENCY_VALUE", "pattern": [{"LIKE_NUM": True}]},
        
        # LOGIC operators
        {"label": "LOGIC", "pattern": [{"LOWER": "and"}], "id": "AND"},
        {"label": "LOGIC", "pattern": [{"LOWER": "or"}], "id": "OR"},
        {"label": "LOGIC", "pattern": [{"LOWER": "as"}, {"LOWER": "well"}, {"LOWER": "as"}], "id": "AND"}
    ]
    
    ruler.add_patterns(patterns)
    return nlp

# Pre-load the module once per process
nlp_model = get_spacy_model()

def parse_with_spacy(text: str):
    return nlp_model(text)
