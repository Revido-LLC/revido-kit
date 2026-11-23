'use client';

import {useMemo, useState, type CSSProperties, type FormEvent} from 'react';
import {Avatar, Badge, Button, Icon, Input, Label} from '@revido-llc/kit';
import {themeVariables} from '@revido-llc/kit/tokens';
import {ArrowDown, ArrowRight, ArrowUp, SlidersHorizontal} from 'lucide-react';
import {AssistantMark} from '../brand/assistant-mark';
import {brandDirections, defaultBrandDirection, guideForDirection, guideFromDescription, matchingBrandDirection} from '../brand/brand-directions';
import {BrandGuideDialog} from '../brand/brand-guide';
import {sanitizeBrandGuide, themeFromGuide} from '../brand/brand-model';
import {useStudio} from '../studio/provider';
import styles from './brand-hero.module.css';

const defaultGuide = defaultBrandDirection;
const samplePrompt = 'Forest green, softer corners';

export function BrandHero() {
  const {brand, setBrand} = useStudio();
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState('');
  const [adjusting, setAdjusting] = useState(false);
  const guide = brand ?? defaultGuide;
  const direction = matchingBrandDirection(guide);
  const directionTitle = direction?.title ?? 'Custom style';
  const mode = guide.previewMode ?? 'light';
  const vars = useMemo(() => themeVariables(themeFromGuide(guide), mode) as CSSProperties, [guide, mode]);
  const stageVars = {'--stage-preset': direction?.stage, '--stage-accent': guide.brand || defaultGuide.brand} as CSSProperties;

  function applyDescription(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!description.trim()) return;
    const result = guideFromDescription(description, guide);
    setBrand(sanitizeBrandGuide(result.guide));
    setFeedback(result.applied
      ? 'Style updated. Try another description to refine it.'
      : 'Saved as a style note for the builder. Try a color, corner shape, or spacing to update the theme.');
    setDescription('');
  }

  return <section id="brand-studio" className={styles.hero} aria-labelledby="brand-studio-title" data-landing-hero>
    <div className={styles.heroInner}>
      <div className={styles.intro}>
        <div className={styles.headline}>
          <div><Badge tone="warning" variant="soft">Public beta</Badge></div>
          <h1 id="brand-studio-title">Make it look<br />like you.</h1>
          <p>Set the look of your next React app. Then build it by chatting.</p>
        </div>
        <div className={styles.controls}>
          <form onSubmit={applyDescription} className={styles.prompt}>
            <Label htmlFor="brand-description">Describe a style</Label>
            <div className={styles.promptField}>
              <AssistantMark size="lg" className={styles.promptMark} />
              <Input id="brand-description" variant="ghost" className={styles.input} placeholder={samplePrompt} value={description} onChange={event => setDescription(event.target.value)} maxLength={600} />
              <Button aria-label="Apply description" title="Apply description" type="submit" size="icon" shape="control" className={styles.submit} disabled={!description.trim()}>
                <Icon as={ArrowUp} tone="inherit" />
              </Button>
            </div>
            {feedback ? <p className={styles.feedback} role="status">{feedback}</p> : null}
          </form>
          <fieldset className={styles.presets}>
            <legend>Try a preset on this site</legend>
            <div className={styles.presetList}>
              {brandDirections.map(option => <Button key={option.id} variant="outline" shape="control" className={styles.preset}
                aria-pressed={brand !== null && direction?.id === option.id} title={option.description}
                onPress={() => {
                  setBrand({...guideForDirection(option, brand), notes: ''});
                  setFeedback(`${option.title} style applied.`);
                }}>
                <span aria-hidden="true" className={styles.presetSwatch} style={{'--swatch': option.accent} as CSSProperties} />{option.title}
              </Button>)}
            </div>
          </fieldset>
        </div>
        <div className={styles.actions}>
          <Button href="#builder" shape="control" className={styles.continue} onPress={() => {if (!brand) setBrand(defaultGuide);}}>
            Build with this style <Icon as={ArrowDown} size="sm" tone="inherit" />
          </Button>
          <Button variant="ghost" shape="control" className={styles.tune} onPress={() => setAdjusting(true)}>
            <Icon as={SlidersHorizontal} size="sm" /> Fine-tune
          </Button>
        </div>
      </div>

      <div className={styles.stage} style={stageVars}>
        <div className={styles.stageLabel}><AssistantMark size="lg" /><span>{directionTitle}</span><span className={styles.live}><span /> Live preview</span></div>
        <div className={`site-grid ${styles.stageBody}`}>
          <div className={styles.specimen} style={{...vars, colorScheme: mode}}>
            <div className={styles.specimenHeader}>
              <span className={styles.specimenBrand}><span className={styles.specimenIcon}><AssistantMark size="md" /></span><span>{guide.name || 'Fieldwork Studio'}</span></span>
              <Avatar name="Avery Chen" size="md" />
            </div>
            <div className={styles.specimenContent}>
              <div className={styles.specimenTitle}><div><p>Projects</p><h2>Website launch</h2></div><Badge tone="success" variant="soft">On track</Badge></div>
              <div className={styles.projectProgress}>
                <div><span>Launch checklist</span><strong>8 of 12</strong></div>
                <meter aria-label="Launch checklist progress" min={0} max={12} value={8} />
              </div>
              <div className={styles.specimenActions}><Button href="#builder" size="sm" shape="control">Open workspace <Icon as={ArrowRight} size="sm" /></Button></div>
            </div>
          </div>
        </div>
        <div className={styles.palette} aria-label="Brand palette">
          {[[guide.brand || defaultGuide.brand, 'Accent'], [guide.gray || defaultGuide.gray, 'Neutral']].map(([color, label]) => <div className={styles.paletteColor} key={label}>
            <span className={styles.paletteSwatch} style={{'--swatch': color} as CSSProperties} aria-hidden="true" />
            <span>{label}<span className={styles.hex}>{color}</span></span>
          </div>)}
          <div className={styles.paletteColor} style={vars}><span className={`${styles.paletteSwatch} ${styles.ink}`} aria-hidden="true" /><span>Text<span className={styles.hex}>{mode === 'dark' ? 'Dark mode' : 'Light mode'}</span></span></div>
        </div>
      </div>
    <BrandGuideDialog isOpen={adjusting} onOpenChange={setAdjusting} value={guide} onChange={setBrand} />
    </div>
  </section>;
}
