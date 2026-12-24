import { useState } from 'react';
import { Button, Drawer, FormField, KeyValue, KeyValueList, TextInput } from '@frankframework/ui-react';

export function DrawerSection() {
  const [details, setDetails] = useState(false);
  const [settings, setSettings] = useState(false);
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Drawer</h2>
        <p className="text-body text-secondary">
          A dialog along the side of the window, for details or a long form. It behaves like a modal.
        </p>
      </header>
      <div id="drawers" className="flex w-fit gap-3 p-1">
        <Button variant="secondary" onClick={() => setDetails(true)}>
          Message details
        </Button>
        <Drawer open={details} onOpenChange={setDetails} title="Message 4f2a" size="sm">
          <KeyValueList>
            <KeyValue label="Adapter">Orders</KeyValue>
            <KeyValue label="Receiver">OrdersFromQueue</KeyValue>
          </KeyValueList>
        </Drawer>
        <Button variant="secondary" onClick={() => setSettings(true)}>
          Adapter settings
        </Button>
        <Drawer
          open={settings}
          onOpenChange={setSettings}
          side="start"
          title="Adapter settings"
          subtitle="They apply after a restart."
          dismissable={false}
          footer={
            <>
              <Button variant="secondary" onClick={() => setSettings(false)}>
                Cancel
              </Button>
              <Button onClick={() => setSettings(false)}>Save</Button>
            </>
          }
        >
          <FormField label="Description">
            <TextInput defaultValue="Sends orders to the warehouse" />
          </FormField>
        </Drawer>
      </div>
    </section>
  );
}
