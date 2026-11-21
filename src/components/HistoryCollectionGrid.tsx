import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { CollectionFolder } from '../contexts/AuthContext';
import HistoryCollectionCard, { type HistoryCollectionCardItem } from './HistoryCollectionCard';

export interface HistoryCollectionGridItem extends HistoryCollectionCardItem {
  savedAt?: number;
}

interface HistoryCollectionGridProps<T extends HistoryCollectionGridItem> {
  items: T[];
  onSelectItem: (item: T) => void;
  onToggleFavorite?: (item: T) => void;
  onChangeFolder?: (item: T, folder: CollectionFolder) => void;
  onRemoveItem?: (item: T) => void;
  showFavoriteButton?: boolean;
  showFolderSelect?: boolean;
  folderLabel?: string;
}

export default function HistoryCollectionGrid<T extends HistoryCollectionGridItem>({
  items,
  onSelectItem,
  onToggleFavorite,
  onChangeFolder,
  onRemoveItem,
  showFavoriteButton = true,
  showFolderSelect = true,
  folderLabel = 'Koleksi:',
}: HistoryCollectionGridProps<T>) {
  // Animate on initial mount only if a brand-new item just caused the empty grid to mount
  const [animateInitialMount] = useState(() =>
    items.some((item) => typeof item.savedAt === 'number' && Date.now() - item.savedAt < 5000)
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-stretch">
        <AnimatePresence mode="popLayout" initial={animateInitialMount}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout="position"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                scale: 0.95,
                transition: { duration: 0.16, ease: 'easeOut' },
              }}
              transition={{
                type: 'spring',
                stiffness: 380,
                damping: 30,
                mass: 0.85,
              }}
              className="h-full"
            >
              <HistoryCollectionCard
                item={item}
                onSelect={() => onSelectItem(item)}
                showFavoriteButton={showFavoriteButton}
                showFolderSelect={showFolderSelect}
                onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item) : undefined}
                onChangeFolder={
                  onChangeFolder ? (folder) => onChangeFolder(item, folder) : undefined
                }
                onRemove={onRemoveItem ? () => onRemoveItem(item) : undefined}
                folderLabel={folderLabel}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
