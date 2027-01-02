import {useState} from 'react';
import {Button, Card, DataTable, SearchField, Tooltip, Icon, EmptyState} from '@revido/kit';
import {Download} from 'lucide-react';
import {columns, download, type Invoice} from './invoice';

export function Invoices({invoices}: {invoices: Invoice[]}) {
  const [query, setQuery] = useState('');
  const found = invoices.filter(({customer}) =>
    customer.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Card padding="none">
      <div className="flex items-center justify-between gap-3 p-4">
        <SearchField aria-label="Search customers" placeholder="Search customers" value={query} onChange={setQuery} />
        <Tooltip content="Download invoices">
          <Button size="icon" shape="pill" onPress={() => download(found)} aria-label="Download invoices">
            <Icon as={Download} size="md" tone="inherit" />
          </Button>
        </Tooltip>
      </div>
      <DataTable aria-label="Invoices" data={found} columns={columns} columnAlign={{amount: 'end'}}
        emptyState={<EmptyState density="compact" icon="inbox" title="No invoices found" description="Try another customer." />} />
    </Card>
  );
}
