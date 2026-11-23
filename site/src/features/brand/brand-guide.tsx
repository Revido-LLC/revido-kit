'use client';

import {useEffect, useMemo, useState, type CSSProperties} from 'react';
import {
  Avatar, Badge, Button, Card, ColorPicker, ComboBox, Dialog, DialogBody, DialogClose, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, Icon, NumberField, SegmentedControl, Switch, Tab, TabList, TabPanel,
  Tabs, TextField, type SelectOption,
} from '@revido-llc/kit';
import {Maximize2, Minimize2, Moon, Sun} from 'lucide-react';
import {themeVariables, type Mode} from '@revido-llc/kit/tokens';
import {AssistantMark} from './assistant-mark';
import {brandDirections, guideForDirection, guideFromDescription, matchingBrandDirection} from './brand-directions';
import {DEFAULT_GUIDE, sanitizeBrandGuide, themeFromGuide, type BrandGuide} from './brand-model';
import {findTypeface, typefaces} from './typefaces';
import styles from './brand-guide.module.css';

const palette = [
  {key:'brand', label:'Accent', defaultColor:'#4460E6', presets:['#4460E6', '#136F53', '#AA4825', '#5749CC']},
  {key:'gray', label:'Neutral', defaultColor:'#E7E5E0', presets:['#E7E5E0', '#E5E4F3', '#E4EBDF', '#EFE3DB']},
  {key:'error', label:'Error', defaultColor:'#C2410C', presets:['#C2410C', '#B91C1C', '#9F1239']},
  {key:'warning', label:'Warning', defaultColor:'#CA8A04', presets:['#CA8A04', '#B45309', '#A16207']},
  {key:'success', label:'Success', defaultColor:'#15803D', presets:['#15803D', '#16A34A', '#0F766E']},
  {key:'info', label:'Info', defaultColor:'#2563EB', presets:['#2563EB', '#1D4ED8', '#0F766E']},
] as const;
const DENSITY_OPTIONS = [
  {value:'compact', label:'Compact'},
  {value:'balanced', label:'Balanced'},
  {value:'comfortable', label:'Comfortable'},
] as const;
const MODE_OPTIONS = [
  {value:'light' as const, label:'Light', leading:{kind:'icon' as const, icon:<Sun />}},
  {value:'dark' as const, label:'Dark', leading:{kind:'icon' as const, icon:<Moon />}},
];

const fontOptions: SelectOption[] = typefaces.map(font => ({
  id:font.id,
  label:font.label,
  meta:font.category,
  leading:{kind:'icon', icon:<span style={{fontFamily:font.family}} className={styles.fontSample}>Aa</span>},
}));

export interface BrandGuideDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  value: BrandGuide | null;
  onChange: (brand: BrandGuide | null) => void;
}

export function BrandGuideDialog({isOpen, onOpenChange, value, onChange}: BrandGuideDialogProps) {
  const [draft, setDraft] = useState<BrandGuide>(value ?? DEFAULT_GUIDE);
  const [fullscreen, setFullscreen] = useState(false);
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setDraft(value ?? DEFAULT_GUIDE);
    setDescription('');
    setFeedback('');
  }, [isOpen, value]);

  const mode = draft.previewMode ?? 'light';
  const previewVars = useMemo(() => ({
    ...themeVariables(themeFromGuide(draft), mode),
    '--draft-heading': findTypeface(draft.fontHeading)?.family ?? 'var(--font-landing-display), var(--font-sans), sans-serif',
    colorScheme:mode,
  }) as CSSProperties, [draft, mode]);
  const active = matchingBrandDirection(draft);
  const previousBody = value?.fontSans;
  const legacyBody = previousBody && !findTypeface(previousBody) ? previousBody : null;
  const bodyOptions = [
    {id:'default', label:'Inter (default)'},
    ...fontOptions.filter(font => font.id !== 'inter'),
    ...(legacyBody ? [{id:legacyBody, label:'Previously saved font'}] : []),
  ];

  const set = (patch: Partial<BrandGuide>) => setDraft(current => ({...current, ...patch}));
  function applyDescription() {
    if (!description.trim()) return;
    const result = guideFromDescription(description, draft);
    setDraft(result.guide);
    setFeedback(result.applied ? 'Style applied to the preview.' : 'Saved as a note for the builder.');
    setDescription('');
  }

  return <Dialog size={fullscreen ? 'full' : 'xl'} isOpen={isOpen} onOpenChange={onOpenChange}>
    <DialogHeader className={styles.header}>
      <div className={styles.title}>
        <DialogTitle>Fine-tune your brand</DialogTitle>
        <DialogDescription>Try a look, then apply it across the site and builder preview.</DialogDescription>
      </div>
      <Button variant="ghost" size="icon" aria-label={fullscreen ? 'Exit full screen' : 'Full screen'} onPress={() => setFullscreen(current => !current)}>
        <Icon as={fullscreen ? Minimize2 : Maximize2} />
      </Button>
    </DialogHeader>

    <DialogBody className={styles.body}>
      <div className={styles.layout}>
        <div role="region" aria-label="Brand preview" className={styles.preview} style={previewVars}>
          <div className={styles.previewBar}>
            <span><AssistantMark size="sm" /> Live preview</span>
            <SegmentedControl aria-label="Preview mode" size="sm" iconOnly value={mode} onChange={(previewMode: Mode) => set({previewMode})} options={MODE_OPTIONS} />
          </div>
          <div className={styles.stage}>
            <Card className={styles.specimen}>
              <div className={styles.specimenHeader}>
                <Avatar name={draft.name || 'Fieldwork Studio'} size="sm" />
                <span>{draft.name || 'Fieldwork Studio'}</span>
                <Badge tone="success" variant="soft" size="sm">On track</Badge>
              </div>
              <div className={styles.specimenBody}>
                <h3>Make room for good work.</h3>
                <p>Plan your next launch, keep the team in sync, and see what’s ready to ship.</p>
                <div className={styles.progress}>
                  <span>Launch checklist</span>
                  <strong>8 of 12</strong>
                  <meter aria-label="Launch checklist progress" min={0} max={12} value={8} />
                </div>
              </div>
            </Card>
          </div>
        </div>

        <Tabs defaultSelectedKey="palette">
          <TabList aria-label="Brand settings">
            <Tab id="palette">Palette</Tab>
            <Tab id="type">Typography</Tab>
            <Tab id="details">Details</Tab>
          </TabList>
          <TabPanel id="palette" className={styles.controls}>
            <div role="group" aria-label="Brand presets" className={styles.presets}>
              {brandDirections.map(option => <Button
                key={option.id}
                variant="outline"
                shape="control"
                aria-pressed={active?.id === option.id}
                onPress={() => {setDraft(guideForDirection(option, draft));setFeedback('');}}
              >
                <span aria-hidden className={styles.swatch} style={{'--swatch':option.accent} as CSSProperties} />
                {option.title}
              </Button>)}
            </div>
            <TextField label="Brand name" value={draft.name} onChange={name => set({name})} placeholder="Fieldwork Studio" />
            <div className={styles.palette} role="group" aria-label="Brand colors">
              {palette.map(({key, label, defaultColor, presets}) => <div className={styles.paletteCell} key={key}>
                <ColorPicker aria-label={`${label} color`} value={draft[key] || defaultColor} onChange={color => set({[key]:color})} presets={[...presets]} />
                <span>{label}<code>{draft[key] || defaultColor}</code></span>
              </div>)}
            </div>
            <div className={styles.description}>
              <TextField label="Describe a style" value={description} onChange={setDescription} placeholder="Forest green, softer corners" />
              <Button variant="outline" shape="control" disabled={!description.trim()} onPress={applyDescription}>Try style</Button>
            </div>
            {feedback && <p className={styles.help} role="status">{feedback}</p>}
          </TabPanel>
          <TabPanel id="type" className={styles.controls}>
            <ComboBox label="Heading font" selectedKey={draft.fontHeading || 'default'}
              items={[{id:'default',label:'Bricolage Grotesque (default)'},...fontOptions.filter(font=>font.id !== 'bricolage')]}
              menuTrigger="focus" placeholder="Search fonts"
              onSelectionChange={key => {if (key) set({fontHeading:key === 'default' ? '' : String(key)});}} />
            <ComboBox label="Body font" selectedKey={!draft.fontSans || draft.fontSans === 'inter' ? 'default' : draft.fontSans}
              items={bodyOptions} menuTrigger="focus" placeholder="Search fonts"
              onSelectionChange={key => {if (key) set({fontSans:key === 'default' ? '' : String(key)});}} />
            <p className={styles.help}>Search by family or style, such as serif or mono.</p>
            {(!draft.fontSans || draft.fontSans === 'inter') && <Switch isSelected={draft.fontFeatures} onChange={fontFeatures => set({fontFeatures})}>Inter alternate letterforms</Switch>}
          </TabPanel>
          <TabPanel id="details" className={styles.controls}>
            <SegmentedControl aria-label="Density" size="sm" value={draft.density}
              onChange={(density: BrandGuide['density']) => set({density})} options={[...DENSITY_OPTIONS]} />
            <div className={styles.radii} role="group" aria-label="Corner radius in pixels">
              <NumberField label="Controls" minValue={0} maxValue={16} value={draft.radiusControl} onChange={radiusControl => set({radiusControl})} size="compact" />
              <NumberField label="Cards" minValue={0} maxValue={24} value={draft.radiusCard} onChange={radiusCard => set({radiusCard})} size="compact" />
              <NumberField label="Dialogs" minValue={0} maxValue={28} value={draft.radiusDialog} onChange={radiusDialog => set({radiusDialog})} size="compact" />
            </div>
            <TextField multiline label="Style notes for the builder" value={draft.notes} onChange={notes => set({notes})} placeholder="Quiet colors, editorial headings, generous spacing" />
          </TabPanel>
        </Tabs>
      </div>
    </DialogBody>
    <DialogFooter>
      {value && <Button variant="ghost" onPress={() => {onChange(null);onOpenChange(false);}}>Clear guide</Button>}
      <DialogClose />
      <Button shape="control" onPress={() => {onChange(sanitizeBrandGuide(draft));onOpenChange(false);}}>Apply style</Button>
    </DialogFooter>
  </Dialog>;
}
