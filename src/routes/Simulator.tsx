import * as React from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { copyAdvisoryText } from '@/components/community/ShareActions';
import { Button, useToast } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { SimulatorControlsCard } from '@/features/simulator/SimulatorControlsCard';
import { SimulatorResultsPanel } from '@/features/simulator/SimulatorResultsPanel';
import { useWhatIfSimulator } from '@/features/simulator/useWhatIfSimulator';

export default function SimulatorPage(): React.ReactElement {
  const { lang } = useProfile();
  const { notify } = useToast();
  const sim = useWhatIfSimulator();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
            {lang === 'hi'
              ? 'व्हाट-इफ पर्यावरण सिम्युलेटर (What-If Lab)'
              : 'What-If Environmental Simulator'}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
            {lang === 'hi'
              ? 'तय करें कि बाहरी समय, वाहन विकल्प या इनडोर शुद्धिकरण बदलने से अनुमानित संपर्क और उत्सर्जन कैसे बदलते हैं।'
              : 'Explore how shifting outdoor timings, transport choices, and indoor filtration change estimated exposure and emissions.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={sim.handleReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'रीसेट करें' : 'Reset'}</span>
          </Button>
          {sim.result && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const summary = sim.result?.summaryText;
                if (!summary) return;
                void copyAdvisoryText(summary).then((ok) => {
                  if (ok) {
                    notify({
                      title:
                        lang === 'hi'
                          ? 'गोपनीयता-सुरक्षित सारांश कॉपी हुआ'
                          : 'Shareable summary copied',
                      variant: 'success',
                    });
                  }
                });
              }}
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'सारांश कॉपी करें' : 'Copy summary'}</span>
            </Button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5">
          <SimulatorControlsCard
            lang={lang}
            input={sim.input}
            setInput={sim.setInput}
            scenarioName={sim.scenarioName}
            setScenarioName={sim.setScenarioName}
            onSave={sim.handleSave}
          />
        </section>

        <section className="lg:col-span-7">
          <SimulatorResultsPanel
            lang={lang}
            running={sim.running}
            result={sim.result}
            allMetrics={sim.allMetrics}
            savedList={sim.savedList}
            onLoadScenario={sim.setInput}
            onDeleteScenario={sim.handleDeleteScenario}
          />
        </section>
      </div>
    </div>
  );
}
