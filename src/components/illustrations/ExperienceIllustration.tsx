'use client';

import type { ExperienceItem } from '@/types/experience';
import { AnimalIllustration } from './AnimalIllustrations';
import { MusicIllustration } from './MusicIllustrations';
import { NatureIllustration } from './NatureIllustrations';
import { ObjectIllustration } from './ObjectIllustrations';
import { ShapeIllustration } from './ShapeIllustrations';
import { VehicleIllustration } from './VehicleIllustrations';

export function ExperienceIllustration({
  experience,
  noteIndex = 0,
}: {
  experience: ExperienceItem;
  noteIndex?: number;
}) {
  switch (experience.category) {
    case 'animals':
      return <AnimalIllustration id={experience.visualId} sync={experience.sync} />;
    case 'colors':
      return (
        <ShapeIllustration
          shapeKind={experience.shapeKind}
          color={experience.shapeColor}
          sync={experience.sync}
        />
      );
    case 'vehicles':
      return <VehicleIllustration id={experience.visualId} sync={experience.sync} />;
    case 'music':
      return (
        <MusicIllustration
          id={experience.visualId}
          sync={experience.sync}
          noteIndex={noteIndex}
        />
      );
    case 'nature':
      return <NatureIllustration id={experience.visualId} sync={experience.sync} />;
    case 'objects':
      return <ObjectIllustration id={experience.visualId} sync={experience.sync} />;
  }
}
