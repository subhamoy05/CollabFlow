import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from './AuthLayout';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useOrganization } from '../../context/OrganizationContext';
import { organizationService } from '../../services/organizationService';
import { projectService } from '../../services/projectService';

const steps = ['Profile', 'Workspace', 'Purpose', 'First project', 'Invite', 'Finish'];
const templates = ['Website Redesign', 'Mobile Application', 'Product Launch', 'Creative Campaign', 'Engineering Sprint'];

export function OnboardingPage() {
  const { user } = useAuth();
  const { currentOrg, createOrg, switchOrg, organizations } = useOrganization();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [workspaceName, setWorkspaceName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectKey, setProjectKey] = useState('');
  const [projectId, setProjectId] = useState(null);
  const [email, setEmail] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const advance = () => { setError(''); setStep((index) => Math.min(index + 1, steps.length - 1)); };

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (step === 1 && workspaceName.trim()) {
        await createOrg({ name: workspaceName.trim() });
        setWorkspaceName('');
      }
      if (step === 3 && projectName.trim() && currentOrg) {
        const { data } = await projectService.createProject({
          organization: currentOrg._id, title: projectName.trim(), key: projectKey.trim().toUpperCase(),
          color: '#b43a23', ...(purpose ? { tags: [purpose] } : {})
        });
        setProjectId(data._id);
        setProjectName('');
        setProjectKey('');
      }
      if (step === 4 && email && currentOrg && !inviteLink) {
        const { data } = await organizationService.inviteMember(currentOrg._id, { email, role: 'Member' });
        setInviteLink(data.inviteLink || '');
        setNotice(data.inviteLink ? 'Invitation link created. Share it with the person you invited.' : 'Invitation created.');
        return;
      }
      if (step === 5) navigate(projectId ? `/app/projects/${projectId}/board` : '/app/dashboard');
      else advance();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'That step could not be saved. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return <AuthLayout title={steps[step]} description={`Workspace setup · Step ${step + 1} of ${steps.length}`}>
    <progress className="setup-progress" value={step + 1} max={steps.length} aria-label="Setup progress" />
    <form className="space-y-4" onSubmit={submit}>
      {error && <p role="alert" className="auth-error">{error}</p>}
      {step === 0 && <p>Welcome, <strong>{user?.name}</strong>. You’re setting up CollabFlow with {user?.email}.</p>}
      {step === 1 && <>
        {organizations.length > 0 && <label className="setup-field">Use an existing workspace <select value={currentOrg?._id || ''} onChange={(event) => switchOrg(event.target.value)}>{organizations.map((org) => <option key={org._id} value={org._id}>{org.name}</option>)}</select></label>}
        <Input label="Or create a workspace" value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} maxLength={80} />
      </>}
      {step === 2 && <label className="setup-field">What are you planning? <select value={purpose} onChange={(event) => setPurpose(event.target.value)}><option value="">Select an option</option><option>Software</option><option>Creative work</option><option>Operations</option><option>Study</option><option>Personal work</option></select></label>}
      {step === 3 && <>
        <label className="setup-field">Start from a project name <select value={templates.includes(projectName) ? projectName : ''} onChange={(event) => { setProjectName(event.target.value); setProjectKey(event.target.value.split(' ').map((word) => word[0]).join('')); }}><option value="">Name it yourself</option>{templates.map((item) => <option key={item}>{item}</option>)}</select></label>
        <Input label="Project name" value={projectName} onChange={(event) => setProjectName(event.target.value)} />
        <Input label="Project key" value={projectKey} onChange={(event) => setProjectKey(event.target.value)} minLength={2} maxLength={10} required={Boolean(projectName.trim())} />
      </>}
      {step === 4 && <>
        {!inviteLink && <Input label="Teammate email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />}
        {notice && <p role="status">{notice}</p>}
        {inviteLink && <Input label="Invitation link" value={inviteLink} readOnly onFocus={(event) => event.target.select()} />}
      </>}
      {step === 5 && <p>{projectId ? 'Your first project is ready.' : 'Your workspace is ready for its first project.'}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {step > 0 && <Button variant="secondary" disabled={saving} onClick={() => { setError(''); setStep(step - 1); }}>Back</Button>}
        {step > 0 && step < 5 && <Button variant="ghost" disabled={saving} onClick={advance}>Skip</Button>}
        <Button type="submit" loading={saving} disabled={(step === 3 && Boolean(projectName) || step === 4 && Boolean(email) && !inviteLink) && !currentOrg}>{step === 5 ? 'Enter workspace' : step === 4 && email && !inviteLink ? 'Create invitation' : 'Continue'}</Button>
      </div>
    </form>
    <Link to="/app/dashboard" className="flow-back inline-flex mt-3">Finish later</Link>
  </AuthLayout>;
}

export function InvitationPage() {
  const { isAuthenticated } = useAuth();
  const { refreshOrgs } = useOrganization();
  const location = useLocation();
  const navigate = useNavigate();
  const token = new URLSearchParams(location.search).get('token');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  async function accept() {
    setError('');
    setSaving(true);
    try {
      const { data } = await organizationService.acceptInvitation(token);
      localStorage.setItem('collabflow_active_org', data._id);
      await refreshOrgs();
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'This invitation could not be accepted.');
    } finally {
      setSaving(false);
    }
  }
  return <AuthLayout title="Join a workspace" description="Use the account matching the email on your invitation.">
    {error && <p role="alert" className="auth-error">{error}</p>}
    {!token ? <p role="alert">This invitation link is missing its token.</p> : isAuthenticated
      ? <Button loading={saving} onClick={accept}>Accept invitation</Button>
      : <div className="flex flex-wrap items-center gap-3"><Link className="workspace-button" to="/login" state={{ from: location }}>Sign in</Link><Link className="product-secondary" to="/register" state={{ from: location }}>Create account</Link></div>}
  </AuthLayout>;
}
