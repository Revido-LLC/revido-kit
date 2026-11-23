'use client';

import {useEffect, useState} from 'react';
import {AddressFields} from '@revido-llc/kit';
import {isAddressCountry, type AddressValue} from '@revido-llc/kit/address';

export function AddressPreview() {
  const [address, setAddress] = useState<AddressValue>({country: ''});
  const [suggestedCountry, setSuggestedCountry] = useState<string>();
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/country', {signal: controller.signal, cache: 'no-store'})
      .then(response => response.ok ? response.json() : null)
      .then((data: {country?: unknown} | null) => {
        if (!controller.signal.aborted && typeof data?.country === 'string' && isAddressCountry(data.country)) {
          setSuggestedCountry(data.country);
        }
      })
      .catch(() => { /* The country picker is available even when there is no estimate. */ });
    return () => controller.abort();
  }, []);

  return <AddressFields className="w-full max-w-(--size-step-96)" value={address} onChange={setAddress} suggestedCountry={suggestedCountry} />;
}
