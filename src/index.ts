import { registerCard } from './utils';
import { GlassCamera } from './cards/glass-camera';
import { GlassTile } from './cards/glass-tile';
import { GlassTv } from './cards/glass-tv';
import { GlassWaterTank } from './cards/glass-water-tank';

registerCard('glass-tile', GlassTile, {
  name: 'Glass Tile',
  description: 'Botão de vidro fosco com ícone, nome e estado.',
});

registerCard('glass-water-tank', GlassWaterTank, {
  name: 'Glass Water Tank',
  description: 'Caixa d\'água com nível animado, nome e volume em litros.',
});

registerCard('glass-camera', GlassCamera, {
  name: 'Glass Camera',
  description: 'Câmera com imagem atualizada a cada 10 s e vídeo ao vivo ao tocar.',
});

registerCard('glass-tv', GlassTv, {
  name: 'Glass TV',
  description: 'TV Samsung com controle remoto ao tocar.',
});
