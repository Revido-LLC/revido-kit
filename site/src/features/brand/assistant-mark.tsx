import {Icon, type IconSize} from '@revido-llc/kit';

export function AssistantMark({size = 'xl', className}: {size?: IconSize; className?: string}) {
  return <Icon name="revido-assistant" size={size} tone="inherit" className={className} />;
}
