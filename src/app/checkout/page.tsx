import { getStore } from '@/lib/db';
import CheckoutClient from '@/components/CheckoutClient';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  const store = await getStore();
  const settings = await store.getSettings();
  return (
    <main>
      <CheckoutClient
        prelaunch={settings.prelaunch}
        freeShippingThreshold={settings.freeShippingThreshold}
      />
    </main>
  );
}
