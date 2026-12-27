import {ColorsPage} from '../../features/colors/colors-page';
import {pageMetadata} from '../../features/seo/metadata';

export const metadata = pageMetadata({path: '/colors', title: 'Colors — choose a few, get every shade', description: 'Choose up to six colors, often only your brand color. Revido Kit makes 80 shades from them, and every hover, border, tint and text color in light and dark. See each one and copy the code.', card: 'colors'});

export default function Colors() {
  return <ColorsPage />;
}
