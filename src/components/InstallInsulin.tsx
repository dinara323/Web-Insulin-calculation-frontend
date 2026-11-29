import { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }>; }
export function InstallInsulin() {
  const [prompt, setPrompt] = useState<InstallEvent>();
  useEffect(() => {
    const ready = (event: Event) => { event.preventDefault(); setPrompt(event as InstallEvent); };
    const installed = () => setPrompt(undefined);
    window.addEventListener('beforeinstallprompt', ready);
    window.addEventListener('appinstalled', installed);
    return () => { window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('appinstalled', installed); };
  }, []);
  return prompt ? <Button variant="outline-primary" size="sm" onClick={async () => {
    await prompt.prompt(); await prompt.userChoice; setPrompt(undefined);
  }}>Установить</Button> : null;
}
