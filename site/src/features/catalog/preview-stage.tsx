import type {ComponentProps} from 'react';

/**
 * The one box every live preview renders in: card thumbnails, the page's live preview, example blocks and the
 * playground. It centres small components at their own size and gives everything else room, so a component that takes
 * its width from its container can never shrink to nothing. The rules live beside `.preview-stage` in globals.css.
 */
export function PreviewStage({className, ...props}: ComponentProps<'div'>) {
  return <div {...props} className={className ? `preview-stage ${className}` : 'preview-stage'} />;
}
