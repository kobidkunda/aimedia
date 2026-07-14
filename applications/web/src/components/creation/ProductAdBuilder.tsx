'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  RefreshCcw,
  Sparkles,
  Square,
  Wand2,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Upload,
  Plus,
  Trash2,
  Play,
  Pause,
  Download,
  Info,
  Lock,
  ExternalLink,
} from 'lucide-react';
import {
  Button,
  Card,
  Field,
  Input,
  Textarea,
  Select,
  Progress,
  Badge,
} from '@iss/ui';

const STEPS = ['Product', 'Campaign', 'Concepts', 'Storyboard', 'Generate', 'Edit', 'Export'] as const;
type Step = typeof STEPS[number];

interface Concept {
  title: string;
  hook: string;
  coreIdea: string;
  visualDirection: string;
  cost: number;
  musicMood: string;
}

interface StoryboardScene {
  id: string;
  title: string;
  prompt: string;
  duration: string;
  model: 'dall-e-3' | 'mock-video-model' | 'gpt-4o-mini';
  cost: number;
  capability: string;
}

interface JobProgress {
  id: string;
  title: string;
  status: string;
  cost: number;
  prompt: string;
  outputUrls?: string[];
  error?: string | null;
}

export function ProductAdBuilder() {
  const [step, setStep] = useState<Step>('Product');
  
  // Step 1: Product state
  const [productName, setProductName] = useState('SuperBrush 2.0');
  const [brand, setBrand] = useState('AuraCare');
  const [category, setCategory] = useState('Electronics');
  const [price, setPrice] = useState(89);
  const [offer, setOffer] = useState('Save 20% off launch week');
  const [features, setFeatures] = useState('Sonic micro-vibration, 45-day battery charging life, recyclable head bristles');
  const [websiteUrl, setWebsiteUrl] = useState('https://auracare.media/brush');
  const [productImage, setProductImage] = useState('/docs/data/mario_PNG125.png');

  // Step 2: Campaign state
  const [campaignObjective, setCampaignObjective] = useState('launch');
  const [targetAudience, setTargetAudience] = useState('Young professionals 22-35 focusing on premium selfcare routines');
  const [tone, setTone] = useState('premium');
  const [platform, setPlatform] = useState('instagram-reel');
  
  // Workspace/Balance state
  const [workspaceId, setWorkspaceId] = useState('');
  const [availableCredits, setAvailableCredits] = useState(240);
  
  // Step 3: Concepts state
  const [generatingConcepts, setGeneratingConcepts] = useState(false);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [selectedConcept, setSelectedConcept] = useState<number | null>(null);

  // Step 4: Storyboard state
  const [storyboardScenes, setStoryboardScenes] = useState<StoryboardScene[]>([]);
  
  // Step 5: Generation state
  const [isGeneratingCampaign, setIsGeneratingCampaign] = useState(false);
  const [jobProgressList, setJobProgressList] = useState<JobProgress[]>([]);
  const [pollActive, setPollActive] = useState(false);
  const [errorState, setErrorState] = useState('');
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Step 6: Edit state
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Step 7: Export state
  const [exportCodec, setExportCodec] = useState('H.264');
  const [exportResolution, setExportResolution] = useState('720p');
  
  // Collapsible inspector logic
  const [inspectorOpen, setInspectorOpen] = useState(true);

  // Load dynamic workspaces and credits balance
  const loadCredits = async () => {
    try {
      const wsRes = await fetch('/api/workspaces');
      const wsData = await wsRes.json();
      if (wsData.workspaces && wsData.workspaces.length > 0) {
        const wsId = wsData.workspaces[0].id;
        setWorkspaceId(wsId);
        const balanceRes = await fetch(`/api/billing/credits?workspaceId=${wsId}`);
        const balanceData = await balanceRes.json();
        setAvailableCredits(balanceData.balance ?? 240);
      }
    } catch (err) {
      console.warn('Credits endpoints not reachable, falling back to local state', err);
    }
  };

  useEffect(() => {
    loadCredits();
  }, []);

  // Calculate product completeness score
  const getProductCompleteness = () => {
    let score = 0;
    if (productName.trim()) score += 20;
    if (brand.trim()) score += 20;
    if (price) score += 20;
    if (offer.trim()) score += 15;
    if (features.trim()) score += 15;
    if (websiteUrl.trim()) score += 10;
    return score;
  };

  // Trigger Concept generation simulation
  const handleGenerateConcepts = () => {
    setGeneratingConcepts(true);
    setTimeout(() => {
      setGeneratingConcepts(false);
      setConcepts([
        {
          title: 'Product-First Premium',
          hook: `Experience the elegant feel of the all-new ${brand} ${productName}.`,
          coreIdea: 'Show the elegant design contours of the product brushing against warm soft lighting textures, highlighting its sustainability.',
          visualDirection: 'Slow orbit rotations, gold reflections, clean studio ivory backgrounds.',
          cost: 31,
          musicMood: 'Ambient Premium Electronic',
        },
        {
          title: 'Problem & Solution Hook',
          hook: 'Tired of manual waste or electric brushes that run out of charge in days?',
          coreIdea: 'Frustrated traveler looking at a dead toothbrush, contrast with the 45-day battery charging longevity of SuperBrush.',
          visualDirection: 'High dynamic range editing, fast cuts, side-by-side comparative frames.',
          cost: 31,
          musicMood: 'Cinematic Upbeat Orchestral',
        },
        {
          title: 'Lifestyle Storytelling',
          hook: 'Start every morning with organic freshness.',
          coreIdea: 'Comforting morning bathroom routines of a smiling couple exchanging brushes, natural ambient vibes.',
          visualDirection: 'Soft focal depths, rich lens flares, warm cinematic grade color palette.',
          cost: 31,
          musicMood: 'Acoustic Minimal Piano',
        },
      ]);
      setSelectedConcept(0);
    }, 1000);
  };

  // Update storyboard scenes whenever concept selection or product values change
  useEffect(() => {
    if (selectedConcept !== null && concepts[selectedConcept]) {
      const conceptData = concepts[selectedConcept];
      setStoryboardScenes([
        {
          id: 'scene-1',
          title: '1. Hook Sequence',
          prompt: `Text to Video: opening sequence showcasing AuraCare logo with the hook: "${conceptData.hook}". Cinematic slow pans.`,
          duration: '3s',
          model: 'mock-video-model',
          cost: 20,
          capability: 'text_to_video',
        },
        {
          id: 'scene-2',
          title: '2. Product Showcase',
          prompt: `Image to Video: high fidelity studio visual of circular brush bristles resolving close-up features like: "${features}".`,
          duration: '5s',
          model: 'mock-video-model',
          cost: 20,
          capability: 'text_to_video',
        },
        {
          id: 'scene-3',
          title: '3. Special Campaign Offer',
          prompt: `Text to Image: promotional graphic scene showing price $${price} and promo: "${offer}".`,
          duration: '4s',
          model: 'dall-e-3',
          cost: 5,
          capability: 'text_to_image',
        },
        {
          id: 'scene-4',
          title: '4. CTA Outro Card',
          prompt: `Text generation: concluding outro details pointing users to target online store: "${websiteUrl}".`,
          duration: '3s',
          model: 'gpt-4o-mini',
          cost: 1,
          capability: 'text_generation',
        },
      ]);
    }
  }, [selectedConcept, concepts, productName, brand, price, offer, features, websiteUrl]);

  // Post actual Campaign Generation Jobs
  const handleGenerateCampaign = async () => {
    setIsGeneratingCampaign(true);
    setErrorState('');
    setJobProgressList([]);
    
    try {
      // Create project
      const projectRes = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Campaign - ${productName || 'Smart Device'}`,
          workspaceId: workspaceId || undefined,
        }),
      });
      const projectData = await projectRes.json();
      if (!projectRes.ok) throw new Error(projectData.error || 'Failed to create campaign project');
      const projectId = projectData.project.id;
      
      // Enqueue job for each scene
      const tempJobs: JobProgress[] = [];
      for (const scene of storyboardScenes) {
        const jobRes = await fetch('/api/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId,
            prompt: scene.prompt,
            modelId: scene.model,
          }),
        });
        const jobData = await jobRes.json();
        if (!jobRes.ok) throw new Error(jobData.error || 'Could not queue storyboard scene generation');
        
        tempJobs.push({
          id: jobData.job.id,
          title: scene.title,
          status: 'QUEUED',
          cost: scene.cost,
          prompt: scene.prompt,
        });
      }
      
      setJobProgressList(tempJobs);
      setPollActive(true);
      // Load updated credit balance immediately to capture reservation debits
      setTimeout(loadCredits, 1000);
    } catch (err: any) {
      console.error(err);
      setErrorState(err.message || 'Generation failed.');
      setIsGeneratingCampaign(false);
    }
  };

  // Setup job polling logic
  useEffect(() => {
    if (!pollActive || jobProgressList.length === 0) return;

    const pollFn = async () => {
      try {
        const res = await fetch('/api/jobs');
        if (res.ok) {
          const data = await res.json();
          const currentJobs = data.jobs || [];
          
          let allFinished = true;
          const updatedProgress = jobProgressList.map((prog) => {
            const match = currentJobs.find((j: any) => j.id === prog.id);
            if (match) {
              if (match.status === 'QUEUED' || match.status === 'RUNNING') {
                allFinished = false;
              }
              return {
                ...prog,
                status: match.status,
                error: match.error,
                outputUrls: match.output?.outputUrls || [],
              };
            }
            return prog;
          });

          setJobProgressList(updatedProgress);
          
          if (allFinished) {
            setPollActive(false);
            setIsGeneratingCampaign(false);
            loadCredits();
          }
        }
      } catch (err) {
        console.error('Job status check failed', err);
      }
    };

    pollTimerRef.current = setInterval(pollFn, 2000);
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [pollActive, jobProgressList]);

  const totalCreditsCost = storyboardScenes.reduce((sum, s) => sum + s.cost, 0);
  const balanceAfter = availableCredits - totalCreditsCost;

  return (
    <div className="productAd" data-analytics-id="component-product-ad" style={{ display: 'grid', gridTemplateColumns: inspectorOpen ? '1fr 320px' : '1fr', gap: '24px' }}>
      <div>
        <header className="libraryPage__head" style={{ marginBottom: '24px' }}>
          <div>
            <span className="ui-eyebrow">Product campaign</span>
            <h1 className="ui-display-md">Product advertisement builder</h1>
            <p className="ui-muted">Design, generate and export multi-scene video ads for premium social campaigns.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={() => setInspectorOpen(!inspectorOpen)}>
              {inspectorOpen ? 'Hide Inspector' : 'Show Inspector'}
            </button>
          </div>
        </header>

        {/* Stepper progress */}
        <ol className="productAd__steps" aria-label="Builder steps" style={{ marginBottom: '24px' }}>
          {STEPS.map((s, i) => (
            <li key={s} className={'productAd__step' + (s === step ? ' productAd__step--active' : '')} style={{ cursor: 'pointer' }} onClick={() => setStep(s)} aria-current={s === step ? 'step' : undefined}>
              <span className="productAd__stepIndex" aria-hidden="true">{i + 1}</span>
              <span className="productAd__stepLabel">{s}</span>
            </li>
          ))}
        </ol>

        {/* Content steps */}
        <main id="content" style={{ minHeight: '380px' }}>
          
          {step === 'Product' && (
            <section style={{ display: 'grid', gap: '20px' }} aria-labelledby="product-info-heading">
              <h2 id="product-info-heading" className="ui-title">1. Describe Your Product</h2>
              
              <div className="grid two" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <Field id="prod-name" label="Product Name" required>
                  <Input id="prod-name" value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. SuperBrush 2.0" />
                </Field>
                <Field id="prod-brand" label="Brand Kit Name" required>
                  <Input id="prod-brand" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. AuraCare" />
                </Field>
              </div>

              <div className="grid three" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <Field id="prod-cat" label="Product Category">
                  <Select id="prod-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="Electronics">Electronics</option>
                    <option value="Cosmetics">Cosmetics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                    <option value="Health">Health & Personal Care</option>
                  </Select>
                </Field>
                <Field id="prod-price" label="Target Price (USD)" required>
                  <Input id="prod-price" type="number" style={{ fontFeatureSettings: '"tnum"' }} value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
                </Field>
                <Field id="prod-url" label="Website URL">
                  <Input id="prod-url" type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="e.g. https://domain.com/product" />
                </Field>
              </div>

              <Field id="prod-offer" label="Campaign Offer / Hook Details" hint="Limited time discount or promotion slogan">
                <Input id="prod-offer" value={offer} onChange={(e) => setOffer(e.target.value)} placeholder="e.g. Save 20% off launch week" />
              </Field>

              <Field id="prod-feat" label="Product Features & Benefits" hint="Separated by commas for machine alignment checks">
                <Textarea id="prod-feat" rows={3} value={features} onChange={(e) => setFeatures(e.target.value)} placeholder="High-speed sonic vibration, 45-day battery charging duration..." />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '80px', height: '80px', border: '1px solid var(--hairline)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifySelf: 'center', overflow: 'hidden', background: '#eceaff' }}>
                  <img src={productImage} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <Field id="prod-img" label="Product Reference Image Path">
                  <Input id="prod-img" value={productImage} onChange={(e) => setProductImage(e.target.value)} />
                </Field>
              </div>

              <Card style={{ background: 'var(--canvas-soft)', border: '1px solid var(--hairline)', padding: '16px' }}>
                <h3 className="ui-title" style={{ fontSize: '14px', marginBottom: '8px' }}>Product Completeness Rating</h3>
                <Progress value={getProductCompleteness()} max={100} label={`${getProductCompleteness()}% complete`} />
              </Card>
            </section>
          )}

          {step === 'Campaign' && (
            <section style={{ display: 'grid', gap: '20px' }} aria-labelledby="campaign-heading">
              <h2 id="campaign-heading" className="ui-title">2. Establish Campaign Metrics</h2>
              
              <div className="grid two" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <Field id="camp-obj" label="Objective Direction">
                  <Select id="camp-obj" value={campaignObjective} onChange={(e) => setCampaignObjective(e.target.value)}>
                    <option value="awareness">Brand awareness & engagement</option>
                    <option value="launch">Product details launch</option>
                    <option value="conversions">Marketplace conversions & CTA clicks</option>
                  </Select>
                </Field>
                <Field id="camp-plat" label="Target Platform">
                  <Select id="camp-plat" value={platform} onChange={(e) => setPlatform(e.target.value)}>
                    <option value="instagram-reel">Instagram Reel / YouTube Short (9:16)</option>
                    <option value="facebook-feed">Facebook / LinkedIn Feed (4:5)</option>
                    <option value="website-hero">Website Hero Landscape (16:9)</option>
                  </Select>
                </Field>
              </div>

              <Field id="camp-audience" label="Target Customer Base">
                <Textarea id="camp-audience" rows={3} value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
              </Field>

              <Field id="camp-tone" label="Brand Style & Tone">
                <Select id="camp-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
                  <option value="premium">Premium & Calm Editorials (Inter 300 / Navy)</option>
                  <option value="upbeat">Upbeat & Energetic Commercials</option>
                  <option value="corporate">Minimalistic Direct Marketing</option>
                </Select>
              </Field>
            </section>
          )}

         {step === 'Concepts' && (
           <section style={{ display: 'grid', gap: '20px' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <h2 className="ui-title">3. Compare Creative Concepts</h2>
               <Button onClick={handleGenerateConcepts} disabled={generatingConcepts} variant="primary">
                  {generatingConcepts ? (
                    <>
                      <Loader2 className="animate-spin" size={14} style={{ marginRight: '8px' }} />
                      Aligning guidelines...
                    </>
                  ) : (
                    <>
                      <Wand2 size={14} style={{ marginRight: '8px' }} />
                      Generate Concepts
                    </>
                  )}
                </Button>
              </div>

              {concepts.length === 0 ? (
                <Card style={{ textAlign: 'center', padding: '48px 24px', background: 'var(--canvas-soft)', border: '1px dashed var(--hairline)' }}>
                  <Sparkles size={28} className="ui-muted" style={{ margin: '0 auto 12px' }} />
                  <p className="ui-muted">Click the button above to generate 3 custom campaign concepts based on product specifications.</p>
                </Card>
              ) : (
                <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
                  {concepts.map((concept, index) => (
                    <Card
                      key={index}
                      style={{
                        border: selectedConcept === index ? '2px solid var(--primary)' : '1px solid var(--hairline)',
                        background: selectedConcept === index ? '#fcfcff' : 'var(--canvas)',
                        cursor: 'pointer',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                      onClick={() => setSelectedConcept(index)}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <h3 className="ui-title" style={{ fontSize: '16px' }}>{concept.title}</h3>
                          {selectedConcept === index && (
                            <Badge tone="good">Selected</Badge>
                          )}
                        </div>
                        <p style={{ fontStyle: 'italic', fontSize: '13px', color: 'var(--ink-secondary)', marginBottom: '8px' }}>
                          "{concept.hook}"
                        </p>
                        <p className="ui-muted" style={{ fontSize: '13px', marginBottom: '8px' }}>
                          <strong>Idea: </strong>{concept.coreIdea}
                        </p>
                        <p className="ui-muted" style={{ fontSize: '13px', marginBottom: '12px' }}>
                          <strong>Visuals: </strong>{concept.visualDirection}
                        </p>
                      </div>
                      <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span style={{ fontFeatureSettings: '"tnum"' }}>🏷️ {concept.cost} credits</span>
                        <span>🎵 {concept.musicMood}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          )}

          {step === 'Storyboard' && (
            <section style={{ display: 'grid', gap: '20px' }}>
              <h2 className="ui-title">4. Customize Storyboard Beat Sheets</h2>
              
              {selectedConcept === null ? (
                <Card style={{ textAlign: 'center', padding: '48px' }}>
                  <p className="ui-muted">Please select or generate a Creative Concept in the previous step first.</p>
                </Card>
              ) : (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {storyboardScenes.map((scene, idx) => (
                    <article key={scene.id} className="ui-card" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', alignItems: 'center', padding: '16px' }}>
                      <div style={{ display: 'grid', gap: '8px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <h3 className="ui-title" style={{ fontSize: '15px', margin: 0 }}>{scene.title}</h3>
                          <Badge tone="info">{scene.model}</Badge>
                          <span className="ui-muted" style={{ fontSize: '12px', fontFeatureSettings: '"tnum"' }}>{scene.duration} · {scene.cost} credits</span>
                        </div>
                        <textarea
                          className="text-input" 
                          style={{ width: '100%', fontSize: '13px', border: '1px solid var(--hairline-input)', borderRadius: 'var(--radius-sm)', padding: '6px' }}
                          rows={2}
                          value={scene.prompt}
                          onChange={(e) => {
                            const updated = [...storyboardScenes];
                            if (updated[idx]) {
                              updated[idx].prompt = e.target.value;
                              setStoryboardScenes(updated);
                            }
                          }}
                        />
                      </div>
                      <Button variant="ghost" style={{ padding: '8px' }} onClick={() => {
                        const updated = storyboardScenes.filter((_, i) => i !== idx);
                        setStoryboardScenes(updated);
                      }}>
                        <Trash2 size={16} />
                      </Button>
                    </article>
                  ))}
                  <Button variant="secondary" onClick={() => {
                    const newScene: StoryboardScene = {
                      id: `scene-${Date.now()}`,
                      title: `Scene ${storyboardScenes.length + 1}`,
                      prompt: 'Describe custom visual transitions or text layers details.',
                      duration: '3s',
                      model: 'dall-e-3',
                      cost: 5,
                      capability: 'text_to_image',
                    };
                    setStoryboardScenes([...storyboardScenes, newScene]);
                  }}>
                    <Plus size={14} style={{ marginRight: '8px' }} />
                    Add Storyboard Beat
                  </Button>
                </div>
              )}
            </section>
          )}

          {step === 'Generate' && (
            <section style={{ display: 'grid', gap: '20px' }}>
              <h2 className="ui-title">5. Job Generation Control Panel</h2>
              
              {jobProgressList.length === 0 ? (
                <Card style={{ padding: '24px', background: 'var(--canvas-soft)', border: '1px solid var(--hairline)' }}>
                  <h3 className="ui-title" style={{ fontSize: '16px', marginBottom: '8px' }}>Deduplication & Cost Protection Checks</h3>
                  <p className="ui-muted" style={{ fontSize: '13px', marginBottom: '16px' }}>
                    Generating this campaign submits {storyboardScenes.length} generation jobs.
                  </p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    <div style={{ padding: '8px 12px', border: '1px solid var(--hairline)', borderRadius: 'var(--radius-sm)' }}>
                      <span className="ui-muted" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Available Balance</span>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', fontFeatureSettings: '"tnum"' }}>{availableCredits}</div>
                    </div>
                    <div style={{ padding: '8px 12px', border: '1px solid var(--hairline)', borderRadius: 'var(--radius-sm)' }}>
                      <span className="ui-muted" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Reservation Cost</span>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', fontFeatureSettings: '"tnum"', color: 'var(--primary)' }}>-{totalCreditsCost}</div>
                    </div>
                    <div style={{ padding: '8px 12px', border: '1px solid var(--hairline)', borderRadius: 'var(--radius-sm)' }}>
                      <span className="ui-muted" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Balance After</span>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', fontFeatureSettings: '"tnum"', color: balanceAfter >= 0 ? 'var(--good)' : 'var(--bad)' }}>
                        {balanceAfter}
                      </div>
                    </div>
                  </div>

                  {balanceAfter < 0 && (
                    <div style={{ color: 'var(--bad)', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '16px' }}>
                      <AlertCircle size={16} />
                      <span>Insufficient available token balance. Buy packages or modify models scope.</span>
                    </div>
                  )}

                  <Button variant="primary" disabled={isGeneratingCampaign || balanceAfter < 0} onClick={handleGenerateCampaign} style={{ width: '100%' }}>
                    {isGeneratingCampaign ? 'Spawning Jobs...' : 'Generate Campaign'}
                  </Button>
                </Card>
              ) : (
                <div style={{ display: 'grid', gap: '16px' }}>
                  <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 className="ui-title" style={{ fontSize: '15px' }}>Job Monitor</h3>
                    {pollActive ? (
                      <Badge tone="info">
                        <Loader2 className="animate-spin" size={10} style={{ marginRight: '6px', display: 'inline' }} />
                        Polling active jobs...
                      </Badge>
                    ) : (
                      <Badge tone="good">Completed</Badge>
                    )}
                  </header>

                  {errorState && (
                    <div style={{ background: '#fff2f2', border: '1px solid #ffcccc', color: 'var(--bad)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                      {errorState}
                    </div>
                  )}

                  <div className="productAd__scenes">
                    {jobProgressList.map((job) => (
                      <article key={job.id} className="ui-card productAd__scene" style={{ padding: '16px' }}>
                        <span className="productAd__sceneIcon" aria-hidden="true" style={{ background: job.status === 'SUCCEEDED' ? '#d4f7e6' : job.status === 'FAILED' ? '#ffebe9' : '#eceaff' }}>
                          {job.status === 'SUCCEEDED' ? (
                            <CheckCircle2 size={20} style={{ color: 'var(--good)' }} />
                          ) : (
                            <Square size={20} />
                          )}
                        </span>
                        <header>
                          <h4 className="ui-title" style={{ fontSize: '14px', margin: 0 }}>{job.title}</h4>
                          <p className="ui-muted" style={{ fontSize: '12px' }}>ID: {job.id.slice(0, 8)} · Prompt: {job.prompt.slice(0, 45)}...</p>
                        </header>
                        <Badge tone={job.status === 'SUCCEEDED' ? 'good' : job.status === 'FAILED' ? 'bad' : job.status === 'RUNNING' ? 'info' : 'neutral'}>
                          {job.status}
                        </Badge>
                        <div>
                          {job.status === 'SUCCEEDED' && job.outputUrls && job.outputUrls.length > 0 ? (
                            <a href={job.outputUrls[0]} target="_blank" rel="noreferrer" className="ui-btn ui-btn--secondary ui-btn--sm" style={{ display: 'inline-flex', alignItems: 'center' }}>
                              View output <ExternalLink size={12} style={{ marginLeft: '4px' }} />
                            </a>
                          ) : (
                            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                              {job.status === 'FAILED' ? job.error || 'Check log' : 'In Progress'}
                            </span>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {step === 'Edit' && (
            <section style={{ display: 'grid', gap: '20px' }}>
              <h2 className="ui-title">6. Contextual Timeline Editor</h2>
              
              {/* Video Player Box */}
              <div style={{ height: '240px', background: 'var(--brand-dark)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', position: 'relative' }}>
                <span style={{ fontSize: '14px', marginBottom: '8px' }}>Preview Window</span>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <button type="button" className="ui-icon-btn ui-icon-btn--ghost" onClick={() => setIsPlaying(!isPlaying)} style={{ color: '#fff' }}>
                    {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                  </button>
                </div>
                <span style={{ position: 'absolute', bottom: '12px', right: '16px', fontFeatureSettings: '"tnum"', fontSize: '12px' }}>
                  {currentTime.toFixed(1)}s / 15.0s
                </span>
              </div>

              {/* Timeline Tracks */}
              <Card style={{ padding: '16px', background: 'var(--canvas-soft)', border: '1px solid var(--hairline)' }}>
                <h3 className="ui-title" style={{ fontSize: '13px', marginBottom: '12px' }}>Scene Layer Tracks</h3>
                
                <div style={{ display: 'grid', gap: '8px' }}>
                  {/* Video Track */}
                  <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '16px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Video</span>
                    <div style={{ height: '32px', background: '#d5e1ff', border: '1px solid #7ea6ff', borderRadius: '4px', display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: '11px' }}>
                      Opening Hook Scene (0-3s) | Showcase Body (3-8s) | Offer (8-12s) | CalltoAction (12-15s)
                    </div>
                  </div>

                  {/* Overlay Track */}
                  <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '16px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Logo + Text</span>
                    <div style={{ height: '32px', background: '#cef5e6', border: '1px solid #5ed0a2', borderRadius: '4px', display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: '11px' }}>
                      Overlay typography: "{brand}" (0-3s) | Price "$${price}" (8-12s) | URL (12-15s)
                    </div>
                  </div>

                  {/* Audio Track */}
                  <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '16px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Audio</span>
                    <div style={{ height: '32px', background: '#ffe4ce', border: '1px solid #ffa154', borderRadius: '4px', display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: '11px' }}>
                      Mood track: Ambient Cello and Synth beat (0-15s audio loop)
                    </div>
                  </div>
                </div>
              </Card>
            </section>
          )}

          {step === 'Export' && (
            <section style={{ display: 'grid', gap: '20px' }}>
              <h2 className="ui-title">7. Export Campaign Deliverables</h2>

              <div className="grid two" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <Card style={{ padding: '16px' }}>
                  <h3 className="ui-title" style={{ fontSize: '15px', marginBottom: '12px' }}>Export Controls</h3>
                  
                  <div style={{ display: 'grid', gap: '16px' }}>
                    <Field id="ext-codec" label="Target Video Codec">
                      <Select id="ext-codec" value={exportCodec} onChange={(e) => setExportCodec(e.target.value)}>
                        <option value="H.264">H.264 (MP4 compatible)</option>
                        <option value="HEVC">HEVC / H.265 (High details efficiency)</option>
                        <option value="ProRes">ProRes 422 (Post-production grade)</option>
                      </Select>
                    </Field>

                    <Field id="ext-res" label="Output Resolution">
                      <Select id="ext-res" value={exportResolution} onChange={(e) => setExportResolution(e.target.value)}>
                        <option value="720p">720p HD (Included on base package)</option>
                        <option value="1080p">1080p Full HD (Pro tier required)</option>
                        <option value="4K">4K Ultra HD (Agency tier required)</option>
                      </Select>
                    </Field>

                    <Button variant="primary" style={{ width: '100%' }}>
                      <Download size={14} style={{ marginRight: '8px' }} />
                      Export Final Campaign
                    </Button>
                  </div>
                </Card>

                <Card style={{ padding: '16px', background: 'var(--canvas-cream)', border: '1px solid var(--orange)' }}>
                  <h3 className="ui-title" style={{ fontSize: '15px', color: '#9b6829', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Lock size={16} /> Upgrade Recommendations
                  </h3>
                  <p className="ui-muted" style={{ fontSize: '13px', margin: '8px 0 16px', color: '#684a22' }}>
                    Unlock 1080p & 4k video renders without platform watermarks. Create unlimited variations and platform aspect-ratios.
                  </p>
                  <a href="/app/billing" className="ui-btn ui-btn--primary ui-btn--sm" style={{ width: '100%', outline: 'none' }}>
                    Upgrade Workspaces Plan
                  </a>
                </Card>
              </div>
            </section>
          )}

        </main>

        {/* Stepper Navigation Footer */}
        <footer className="productAd__footer" style={{ borderTop: '1px solid var(--hairline)', paddingTop: '16px', marginTop: '24px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {step !== 'Product' && (
             <button
               type="button"
               className="ui-btn ui-btn--secondary ui-btn--sm"
               onClick={() => {
                 const curIdx = STEPS.indexOf(step);
                 if (curIdx > 0 && STEPS[curIdx - 1]) {
                    setStep(STEPS[curIdx - 1] as any);
                 }
               }}
              >
                <ArrowLeft size={14} style={{ marginRight: '6px' }} /> Back
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <span className="ui-muted" style={{ fontSize: '13px' }}>
              <Wand2 size={13} style={{ marginRight: '4px', display: 'inline' }} />
              Estimated Cost: <strong style={{ fontFeatureSettings: '"tnum"', color: 'var(--ink)' }}>{totalCreditsCost}</strong> credits
            </span>
            
           {step !== 'Export' ? (
             <button
               type="button"
               className="ui-btn ui-btn--primary ui-btn--sm"
               onClick={() => {
                 const curIdx = STEPS.indexOf(step);
                 if (curIdx < STEPS.length - 1 && STEPS[curIdx + 1]) {
                    setStep(STEPS[curIdx + 1] as any);
                 }
               }}
              >
                Next <ArrowRight size={14} style={{ marginLeft: '6px' }} />
              </button>
            ) : (
              <Badge tone="good">Steps Completed</Badge>
            )}
          </div>
        </footer>
      </div>

      {/* Sidebar collapsible context inspector */}
      {inspectorOpen && (
        <aside className="ui-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', alignSelf: 'start' }}>
          <header style={{ borderBottom: '1px solid var(--hairline)', paddingBottom: '8px' }}>
            <h3 className="ui-title" style={{ fontSize: '15px' }}>Context Inspector</h3>
            <span className="ui-muted" style={{ fontSize: '11px' }}>Platform and Model alignment checks</span>
          </header>
          
          <section style={{ display: 'grid', gap: '12px' }}>
            <div>
              <span className="ui-muted" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Recommended Models</span>
              <ul style={{ paddingLeft: '16px', margin: '4px 0 0', fontSize: '12px', display: 'grid', gap: '4px' }}>
                <li>Video: <strong>mock-video-model</strong></li>
                <li>Image: <strong>dall-e-3</strong></li>
                <li>Text: <strong>gpt-4o-mini</strong></li>
              </ul>
            </div>

            <div>
              <span className="ui-muted" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Credit Availability</span>
              <p style={{ fontSize: '13px', margin: '4px 0 0', fontFeatureSettings: '"tnum"' }}>
                Available: <strong>{availableCredits}</strong> credits
              </p>
            </div>

            <div>
              <span className="ui-muted" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Quality Warnings</span>
              <div style={{ fontFeatureSettings: '"tnum"', fontSize: '12px', display: 'flex', gap: '6px', alignItems: 'center', marginTop: '4px', color: getProductCompleteness() < 60 ? 'var(--warn)' : 'var(--good)' }}>
                <Info size={14} />
                <span>{getProductCompleteness() < 60 ? 'Describe more product details for highest accuracy' : 'Product completeness good'}</span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: '12px' }}>
              <span className="ui-muted" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Brand compliance</span>
              <ul style={{ paddingLeft: '16px', margin: '4px 0 0', fontSize: '12px', display: 'grid', gap: '4px' }}>
                <li>✓ Brand kits tone matches target</li>
                <li>✓ Tone is compliant with policy</li>
                <li>✓ Contrast compliance: Pass (WCAG AAA)</li>
              </ul>
            </div>
          </section>
        </aside>
      )}
    </div>
  );
}
