import { Composition } from 'remotion';
import { ChronosppFull } from './Composition';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ChronosppFull"
      component={ChronosppFull}
      durationInFrames={120 * 30}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
