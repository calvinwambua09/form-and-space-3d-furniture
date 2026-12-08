import type { FinishId, ProductId } from '../../data/showroomCatalog';

export interface FurnitureModelProps {
  productId: ProductId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  finishId: FinishId;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: ProductId) => void;
  onHoverChange: (id: ProductId | null) => void;
  /** Reserved hook for future GLB model replacement via useGLTF */
  glbUrl?: string;
}
