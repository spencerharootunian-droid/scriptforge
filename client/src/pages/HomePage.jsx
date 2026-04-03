import TopBar from '../components/layout/TopBar';
import GeneratorChat from '../components/generator/GeneratorChat';

export default function HomePage() {
  return (
    <div className="flex flex-col h-screen">
      <TopBar
        title={
          <span>
            Script<span className="text-primary-500">Forge</span>
          </span>
        }
      />
      <div className="flex-1 overflow-hidden">
        <GeneratorChat />
      </div>
    </div>
  );
}
