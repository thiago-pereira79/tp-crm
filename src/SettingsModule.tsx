import { useState } from 'react';
import { Download, Upload, Palette, Database, ShieldCheck } from 'lucide-react';
import { exportCrmBackup, parseCrmBackupFile, restoreCrmBackup, restoreOriginalDemoDatabase } from './backup';
import type { DemoRole } from './Login';
import { canPerform } from './authorization';

type Props = { profile: DemoRole; actor: string; theme: string; language: string; onTheme: (value: string) => void; onLanguage: (value: string) => void; onNotify: (message: string) => void };
export default function SettingsModule({ profile, actor, theme, language, onTheme, onLanguage, onNotify }: Props) {
  const canExport=canPerform(actor,'backup','export'),canRestore=canPerform(actor,'backup','restore'),canReset=canPerform(actor,'demo','reset');
  const [backup, setBackup] = useState<Awaited<ReturnType<typeof parseCrmBackupFile>> | null>(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const downloadBackup = async () => {
    setBusy(true); setError('');
    try {
      const content = await exportCrmBackup(actor);
      const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = `tp-crm-backup-${new Date().toISOString().slice(0, 10)}.json`; link.click(); URL.revokeObjectURL(url);
      onNotify('Backup local exportado.');
    } catch { setError('Não foi possível exportar o backup.'); } finally { setBusy(false); }
  };
  const chooseBackup = async (file?: File) => {
    setBackup(null); setError(''); if (!file) return;
    try { const parsed = await parseCrmBackupFile(file); setBackup(parsed); setFileName(file.name); setCounts(Object.fromEntries(Object.entries(parsed.tables).map(([name, rows]) => [name, rows.length]))); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Arquivo inválido.'); }
  };
  const confirmRestore = async () => {
    if (!backup || !window.confirm('Restaurar este backup substituirá todos os dados locais do TP CRM neste navegador. Deseja continuar?')) return;
    setBusy(true); setError('');
    try { await restoreCrmBackup(backup, actor); setBackup(null); setFileName(''); onNotify('Backup restaurado com sucesso.'); window.setTimeout(()=>window.location.reload(),600); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Falha ao restaurar. A transação foi revertida.'); }
    finally { setBusy(false); }
  };
  const resetDemo = async () => {
    if (!window.confirm('A demonstração original substituirá leads, contatos, empresas, oportunidades, atividades, chamados, carteira, contratos, pedidos, pesquisas, campanhas, segmentos, eventos, auditoria, regras e notificações deste TP CRM, além de redefinir tema/idioma. Esta ação não pode ser desfeita sem um backup. Continuar?')) return;
    setBusy(true); setError('');
    try { await restoreOriginalDemoDatabase(actor); onNotify('Demonstração original restaurada.'); window.setTimeout(()=>window.location.reload(),600); }
    catch (cause) { setError(cause instanceof Error ? `A demonstração não foi restaurada: ${cause.message}` : 'Falha ao restaurar a demonstração.'); }
    finally { setBusy(false); }
  };
  return <div className="settings-module">
    <section className="card settings-card"><div className="settings-card-head"><Palette/><div><h2>Preferências de aparência</h2><p>Preferências persistidas neste navegador. A cobertura de tradução ainda é parcial.</p></div></div>
      <div className="settings-fields"><label>Tema<select value={theme} onChange={event => onTheme(event.target.value)}><option value="light">Claro</option><option value="dark">Escuro</option><option value="system">Preferência do sistema</option></select></label><label>Idioma<select value={language} onChange={event => onLanguage(event.target.value)}><option value="pt-BR">Português (Brasil)</option><option value="en">English</option><option value="es">Español</option></select></label></div><p className="settings-warning">O tema é aplicado à estrutura principal e persiste. A seleção de idioma persiste e define o locale do documento; as traduções completas das telas ainda estão pendentes.</p>
    </section>
    <section className="card settings-card"><div className="settings-card-head"><ShieldCheck/><div><h2>Perfil e acesso demonstrativo</h2><p>O perfil controla a navegação disponível na demonstração; não é uma barreira de segurança.</p></div></div><p className="settings-info">Perfil ativo: <b>{profile}</b>. Usuários, equipes e permissões são dados simulados e não editáveis nesta versão.</p></section>
    <section className="card settings-card"><div className="settings-card-head"><Database/><div><h2>Backup e restauração local</h2><p>Backup JSON versionado do IndexedDB do TP CRM, incluindo dados, configurações, eventos e trilhas locais.</p></div></div>
      <div className="settings-actions"><button className="button secondary" disabled={busy||!canExport} onClick={() => void downloadBackup()}><Download size={15}/> Exportar backup</button><label className="button secondary settings-file" aria-disabled={!canRestore}><Upload size={15}/> Selecionar backup<input aria-label="Selecionar arquivo de backup" type="file" accept="application/json,.json" disabled={busy||!canRestore} onChange={event => void chooseBackup(event.target.files?.[0])}/></label></div>
      {fileName && backup && <div className="backup-preview" role="status"><b>{fileName}</b><span>Versão {backup.schemaVersion} · {new Date(backup.exportedAt).toLocaleString()}</span><p>{Object.entries(counts).map(([name, count]) => `${name}: ${count}`).join(' · ')}</p><button className="button primary" disabled={busy||!canRestore} onClick={() => void confirmRestore()}>Confirmar restauração</button></div>}
      {error && <p className="settings-error" role="alert">{error}</p>}
      <p className="settings-warning">A restauração substitui os stores do CRM numa transação IndexedDB. Preferências visuais e a sessão demonstrativa ficam neste navegador. Exportações contêm os dados fictícios e/ou registros criados localmente; mantenha o arquivo protegido.</p>
      <div className="demo-reset"><div><b>Restaurar demonstração original</b><p>Substitui os dados locais do CRM pelo conjunto fictício inicial e redefine tema/idioma. Faça um backup se quiser preservar alterações.</p></div><button className="button secondary" disabled={busy||!canReset} onClick={()=>void resetDemo()}>Restaurar dados da demonstração</button></div>
    </section>
  </div>;
}

