import { registerCard } from './utils';
import { GlassTile } from './cards/glass-tile';

registerCard('glass-tile', GlassTile, {
  name: 'Glass Tile',
  description: 'Botão de vidro fosco com ícone, nome e estado.',
});
