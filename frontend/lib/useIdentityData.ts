"use client";
import { useState, useEffect } from 'react';

export function useIdentityData() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadVault = async () => {
      try {
        const res = await fetch('/api/vault');
        const db = await res.json();
        setData(db);
      } catch (e) {
        console.error("Fetch DB failed:", e);
      } finally {
        setLoading(false);
      }
    };
    
    loadVault();
    window.addEventListener('vault_updated', loadVault);
    return () => window.removeEventListener('vault_updated', loadVault);
  }, []);

  const mutateVault = async (mutationFn: (prev: any) => any) => {
    try {
      // Safely process modifications utilizing explicit JSON REST interactions
      const res = await fetch('/api/vault');
      const currentData = await res.json();
      const mutated = mutationFn(currentData);
      const preserveLocalBankVerification = mutated?.bank_verified === true;
      
      await fetch('/api/vault', {
         method: 'POST',
         body: JSON.stringify(mutated)
      });
      
      setData(mutated);
      // If this mutation marks bank verification complete, keep it visible in-session.
      // A browser refresh/logout still resets to false via GET /api/vault policy.
      if (!preserveLocalBankVerification) {
        window.dispatchEvent(new Event('vault_updated'));
      }
      window.dispatchEvent(new Event('vault_session_changed'));
    } catch (e) {
      console.error("Mutation protocol failed: ", e);
    }
  };

  return { data, loading, mutateVault };
}
