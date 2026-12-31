import {
  BookOpen,
  Boxes,
  Gift,
  GraduationCap,
  Hammer,
  Heart,
  Layers,
  Lightbulb,
  Package,
  Palette,
  PenTool,
  Ruler,
  Scissors,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export const categoryIconOptions = [
  { label: 'Paquete', value: 'package' },
  { label: 'Tijeras', value: 'scissors' },
  { label: 'Libro', value: 'book-open' },
  { label: 'Bolsa de compra', value: 'shopping-bag' },
  { label: 'Paleta de colores', value: 'palette' },
  { label: 'Regla', value: 'ruler' },
  { label: 'Llave inglesa', value: 'wrench' },
  { label: 'Punzón', value: 'pen-tool' },
  { label: 'Destellos', value: 'sparkles' },
  { label: 'Corazón', value: 'heart' },
  { label: 'Regalo', value: 'gift' },
  { label: 'Capas', value: 'layers' },
  { label: 'Cajas', value: 'boxes' },
  { label: 'Martillo', value: 'hammer' },
  { label: 'Bombilla', value: 'lightbulb' },
  { label: 'Birrete', value: 'graduation-cap' },
  { label: 'Envío', value: 'truck' },
  { label: 'Etiqueta', value: 'tag' },
] as const

export type CategoryIconName = (typeof categoryIconOptions)[number]['value']

const icons: Record<CategoryIconName, LucideIcon> = {
  package: Package,
  scissors: Scissors,
  'book-open': BookOpen,
  'shopping-bag': ShoppingBag,
  palette: Palette,
  ruler: Ruler,
  wrench: Wrench,
  'pen-tool': PenTool,
  sparkles: Sparkles,
  heart: Heart,
  gift: Gift,
  layers: Layers,
  boxes: Boxes,
  hammer: Hammer,
  lightbulb: Lightbulb,
  'graduation-cap': GraduationCap,
  truck: Truck,
  tag: Tag,
}

export const categoryIcon = (icon?: string | null): LucideIcon =>
  icons[icon as CategoryIconName] ?? Package
