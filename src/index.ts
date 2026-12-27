import { registerCard } from './utils';
import { GlassTile } from './cards/glass-tile';
import { GlassWaterTank } from './cards/glass-water-tank';

registerCard('glass-tile', GlassTile, {
  name: 'Glass Tile',
  description: 'Botão de vidro fosco com ícone, nome e estado.',
});

registerCard('glass-water-tank', GlassWaterTank, {
  name: 'Glass Water Tank',
  description: 'Caixa d\'água com nível animado, nome e volume em litros.',
});
