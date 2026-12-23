import { PaidMark } from '../../../shared/PaidMark';
import { Table, type Column } from '../../../shared/Table';
import { PaywallBody, paywallTitle, type PaywallProps } from '../../../paid/PaywallModal';
import { TITLES, type PaidEntry } from '../../../paid/paywallCopy';
import { Code, ENDED_ON, Heading, ModalSpecimen, noop, Overline, Sheet, Text, TRIAL } from './kit';

const OFFER: PaywallProps = {
  entry: 'metric',
  state: 'free',
  trialDays: 90,
  trialStart: TRIAL.startedOn,
  trialEnd: TRIAL.date,
};

const mark = <PaidMark className="ml-0.5 shrink-0" />;

const WHERE: Record<PaidEntry, string> = {
  metric: 'A widget on Analytics',
  page: 'Dashboard actions, Export',
  share: 'Dashboard actions, Share',
  order: 'Orders, Export',
  benefit: 'Benefit page, both Exports',
  alerts: 'Benefit page, a usage alert switch',
};

const TITLE_ROWS = (Object.keys(TITLES) as PaidEntry[]).map(entry => ({
  entry,
  where: WHERE[entry],
  title: TITLES[entry],
}));

const TITLE_COLUMNS: Column<(typeof TITLE_ROWS)[number]>[] = [
  { title: 'The click', width: 270, cell: r => r.where },
  { title: 'The title', width: 220, cell: r => r.title },
];

export function PaywallOffer() {
  return (
    <Sheet
      title="The paywall: the offer"
      note="One dialog for every blocked click, so the tenant stays on the screen they were on. One action starts the trial, one leads to a person. No price and no plan comparison."
    >
      <div className="flex gap-14">
        <div>
          <Overline note="trial available">Free</Overline>
          <ModalSpecimen title={paywallTitle(OFFER)} mark={mark}>
            <PaywallBody {...OFFER} />
          </ModalSpecimen>
        </div>
        <div className="w-[640px]">
          <Heading className="mb-3">Only the title changes, and it names the action</Heading>
          <Table size="small" columns={TITLE_COLUMNS} rows={TITLE_ROWS} rowKey={r => r.entry} />
          <Text className="mt-5" lead="Export or Download.">
            It is Export when the click makes a task and the file arrives in Export Management, and Download when the
            file goes straight to the browser. So the brief’s Download this metric became Export this metric.
          </Text>
          <Text className="mt-3" lead="What the closing line says.">
            It names what survives the trial: Analytics and Orders stay readable, and exported files stay downloadable.
            Only new exports, sharing and usage alerts stop.
          </Text>
          <Text className="mt-3" lead="The words.">
            Every string is in <Code>paywallCopy.ts</Code>, marked approved or drafted. The drafted ones still need a
            sign-off.
          </Text>
        </div>
      </div>
    </Sheet>
  );
}

export function PaywallProgress() {
  return (
    <Sheet
      title="The paywall: starting the trial, and when it fails"
      note="The dialog waits while the trial is set up and does not close before it is ready. If the setup fails, everything is rolled back and the tenant’s one trial is not used."
    >
      <div className="flex gap-14">
        <div>
          <Overline note="after Start free trial">Starting</Overline>
          <ModalSpecimen title={paywallTitle(OFFER)} mark={mark}>
            <PaywallBody {...OFFER} phase="confirming" />
          </ModalSpecimen>
        </div>
        <div>
          <Overline note="rolled back">Failed</Overline>
          <ModalSpecimen title={paywallTitle({ ...OFFER, phase: 'failed' })} failed>
            <PaywallBody {...OFFER} phase="failed" />
          </ModalSpecimen>
        </div>
      </div>
      <div className="mt-8 grid max-w-[1014px] grid-cols-2 gap-14">
        <Text lead="The spinner is on the button.">
          Not over the dialog, so the tenant can still read what they are agreeing to while it runs.
        </Text>
        <Text lead="Retry is the only button, and the cross stays.">
          The failed dialog has no PRO badge: it is about a trial that did not start and not about the tier. It says the
          trial was not used, because with one per account a failed attempt looks expensive.
        </Text>
      </div>
    </Sheet>
  );
}

export function PaywallExpired() {
  const trial: PaywallProps = { entry: 'order', state: 'trial-expired', endedOn: ENDED_ON, onOpenExports: noop };
  const sub: PaywallProps = { ...trial, state: 'subscription-expired' };
  const specimen = (label: string, props: PaywallProps) => (
    <div>
      <Overline>{label}</Overline>
      <ModalSpecimen title={paywallTitle(props)} mark={mark}>
        <PaywallBody {...props} />
      </ModalSpecimen>
    </div>
  );

  return (
    <Sheet
      title="The paywall: expired, two causes and one layout"
      note="An offer argues for something the tenant never had. This accounts for something they just lost, and most of it is good news. No second trial is offered."
    >
      <div className="flex gap-8">
        {specimen('Trial expired', trial)}
        {specimen('Subscription expired', sub)}
        <div className="w-[336px] space-y-5">
          <div>
            <Heading>Still yours comes first</Heading>
            <Text className="mt-1.5">
              Four things survive and four actions stop. The second half is quieter, never struck through and never red.
            </Text>
          </div>
          <div>
            <Heading>A tick is kept, a crown is paid</Heading>
            <Text className="mt-1.5">
              In the offer every line is PRO, so every line ticks. Here the list is mixed, so the crown marks what needs
              PRO.
            </Text>
          </div>
          <div>
            <Heading>Why there are two buttons</Heading>
            <Text className="mt-1.5">
              This click usually came from someone after a file, and that file is often already in Export Management,
              which is free.
            </Text>
          </div>
          <div>
            <Heading>The badge follows the title</Heading>
            <Text className="mt-1.5">
              The mark from the control is carried into the dialog it opened, on every variant that says PRO is needed.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
