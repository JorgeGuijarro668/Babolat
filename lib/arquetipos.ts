// Grupos de gusto INTERNOS: sirven para contar demanda en una zona. Nunca se muestran como etiqueta de una persona
// (decisión de Diego 18:05: no catalogar; la persona ve su paleta y recomendaciones). `nombre` describe el sabor, no a la persona.
import type { FlavorVector } from './types';
import { fill } from './flavor';

export type Arquetipo = { id: string; nombre: string; frase: string; centroide: FlavorVector; platilloIdeal: string };

export const ARQUETIPOS: Arquetipo[] = [
  { id: 'acidos', nombre: 'ácido y cítrico', frase: 'Lo que repites es ácido, cítrico y crujiente.', platilloIdeal: 'aguachile o tostada de ceviche',
    centroide: fill({ acido: 4.5, citrico: 4.3, crujiente: 3.6, picante: 3.2, pesado: 1.2, temperatura: 1.2, cremoso: 0.8 }) },
  { id: 'brasa', nombre: 'a la brasa', frase: 'Te mueve el humo, la carne y el umami.', platilloIdeal: 'arrachera o costilla al carbón',
    centroide: fill({ ahumado: 4.5, umami: 4.3, salado: 3.5, pesado: 3.8, temperatura: 4.2, citrico: 0.8 }) },
  { id: 'reconfort', nombre: 'cremoso y reconfortante', frase: 'Eliges lo cremoso, caliente y abundante.', platilloIdeal: 'caldo, pasta cremosa o enchiladas suizas',
    centroide: fill({ cremoso: 4.4, lacteo: 4, pesado: 4.2, temperatura: 4.4, salado: 3, acido: 0.8 }) },
  { id: 'fuego', nombre: 'picante y especiado', frase: 'Pides más picante de lo que dices.', platilloIdeal: 'ramen picante, curry o salsa macha',
    centroide: fill({ picante: 4.7, especiado: 4.3, umami: 3.4, temperatura: 3.8, dulce: 1 }) },
  { id: 'fresco', nombre: 'ligero y fresco', frase: 'Buscas lo ligero, herbal y frío.', platilloIdeal: 'bowl o ensalada con proteína y cítrico',
    centroide: fill({ herbal: 4.3, pesado: 0.8, temperatura: 1.2, citrico: 3.3, acido: 2.8, crujiente: 3, lacteo: 0.6 }) },
  { id: 'dulce', nombre: 'dulce', frase: 'Tu decisión casi siempre termina en dulce.', platilloIdeal: 'postre de la casa o bebida dulce',
    centroide: fill({ dulce: 4.6, lacteo: 3.6, cremoso: 3.6, pesado: 3, picante: 0.4, acido: 0.8 }) },
];
