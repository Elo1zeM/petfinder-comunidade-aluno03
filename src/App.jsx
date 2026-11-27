import { useEffect, useMemo, useState } from 'react'
import {
  PawPrint, Search, Plus, MapPin, Camera, Heart, LogOut, Menu,
  X, Mail, Lock, User, ArrowRight, LocateFixed, ImagePlus,
  CheckCircle2, AlertCircle, LoaderCircle, Footprints, ShieldCheck
} from 'lucide-react'
import { Camera as NativeCamera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'
import { Capacitor } from '@capacitor/core'
import { hasSupabaseConfig, supabase } from './lib/supabase'

const demoPets = [
  {
    id: 'demo-1', nome_pet: 'Luna', status: 'Perdido', especie: 'Cachorra',
    descricao: 'Vira-lata caramelo, porte médio. Estava usando uma coleira rosa.',
    bairro: 'Jardim Europa', cidade: 'Sorocaba - SP', latitude: null, longitude: null,
    foto_base64: '', created_at: new Date().toISOString(), demo: true, initials: 'LU'
  },
  {
    id: 'demo-2', nome_pet: 'Mingau', status: 'Perdido', especie: 'Gato',
    descricao: 'Gatinho branco e cinza, muito dócil. Atende pelo nome.',
    bairro: 'Vila Carvalho', cidade: 'Sorocaba - SP', latitude: null, longitude: null,
    foto_base64: '', created_at: new Date(Date.now() - 86400000).toISOString(), demo: true, initials: 'MI'
  },
  {
    id: 'demo-3', nome_pet: 'Thor', status: 'Perdido', especie: 'Cachorro',
    descricao: 'Cachorro grande, pelagem preta e peito branco.',
    bairro: 'Centro', cidade: 'Votorantim - SP', latitude: null, longitude: null,
    foto_base64: '', created_at: new Date(Date.now() - 172800000).toISOString(), demo: true, initials: 'TH'
  }
]

function App() {
  const [screen, setScreen] = useState('login')
  const [mode, setMode] = useState('login')
  const [session, setSession] = useState(null)
  const [pets, setPets] = useState(demoPets)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ email: '', password: '', name: '' })
  const [petForm, setPetForm] = useState({ nome_pet: '', especie: 'Cachorro', descricao: '', bairro: '', cidade: 'Sorocaba - SP' })
  const [photo, setPhoto] = useState('')
  const [coords, setCoords] = useState(null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session) setScreen('feed')
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (nextSession) setScreen('feed')
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (screen === 'feed' && session && supabase) loadPets()
  }, [screen, session])

  async function loadPets() {
    const { data, error } = await supabase.from('petfinder_alertas').select('*').order('created_at', { ascending: false })
    if (!error && data) setPets(data)
    else if (error) setNotice('Não foi possível carregar os alertas. Confira a tabela e as políticas do Supabase.')
  }

  async function handleAuth(e) {
    e.preventDefault()
    setNotice('')
    if (!hasSupabaseConfig) {
      setNotice('Configure o arquivo .env com as chaves do Supabase para habilitar o login. O mural de demonstração já pode ser visualizado.')
      return
    }
    setLoading(true)
    const result = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
      : await supabase.auth.signUp({ email: form.email, password: form.password, options: { data: { nome: form.name } } })
    setLoading(false)
    if (result.error) setNotice(result.error.message)
    else if (mode === 'register' && !result.data.session) setNotice('Cadastro realizado! Confira seu e-mail para confirmar a conta.')
    else setScreen('feed')
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut()
    setSession(null)
    setScreen('login')
  }

  async function choosePhoto() {
    try {
      const image = await NativeCamera.getPhoto({
        quality: 70, allowEditing: true, resultType: CameraResultType.Base64,
        source: CameraSource.Prompt
      })
      if (image.base64String) setPhoto(`data:image/${image.format || 'jpeg'};base64,${image.base64String}`)
    } catch (error) {
      if (!Capacitor.isNativePlatform()) setNotice('No navegador, permita o acesso à câmera ou use o botão de selecionar arquivo.')
    }
  }


async function getLocation() {
  try {
    setNotice('Buscando sua localização...')

    let position

    if (Capacitor.isNativePlatform()) {
      const permission = await Geolocation.requestPermissions()

      if (permission.location !== 'granted') {
        throw new Error('Permita o acesso à localização do aplicativo.')
      }

      position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 60000,
        maximumAge: 10000
      })

    } else {
      if (!navigator.geolocation) {
        throw new Error('Geolocalização não disponível neste navegador.')
      }

      position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: false,
            timeout: 60000,
            maximumAge: 30000
          }
        )
      })
    }

    setCoords({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude
    })

    setNotice('Localização adicionada com sucesso!')

  } catch (error) {
    console.error('Erro GPS:', error)

    if (error.code === 1) {
      setNotice('Acesso à localização negado. Permita nas configurações.')
    } else if (error.code === 2) {
      setNotice('Não foi possível identificar sua localização.')
    } else if (error.code === 3) {
      setNotice('A localização demorou demais. Verifique os serviços de localização do Windows.')
    } else {
      setNotice(error.message || 'Erro ao obter localização.')
    }
  }
}

  async function publishAlert(e) {
    e.preventDefault()
    if (!petForm.nome_pet.trim() || !petForm.bairro.trim()) {
      setNotice('Preencha pelo menos o nome do pet e o bairro.')
      return
    }
    if (!hasSupabaseConfig || !session) {
      setNotice('Para publicar um alerta, configure o Supabase e entre na sua conta.')
      return
    }
    setLoading(true)
    const { error } = await supabase.from('petfinder_alertas').insert({
      user_id: session.user.id,
      nome_pet: petForm.nome_pet.trim(),
      status: 'Perdido',
      foto_base64: photo || null,
      latitude: coords?.latitude ?? null,
      longitude: coords?.longitude ?? null,
      especie: petForm.especie,
      descricao: petForm.descricao,
      bairro: petForm.bairro,
      cidade: petForm.cidade
    })
    setLoading(false)
    if (error) setNotice(`Erro ao publicar: ${error.message}`)
    else {
      setNotice('Alerta publicado! Obrigado por ajudar a comunidade.')
      setPetForm({ nome_pet: '', especie: 'Cachorro', descricao: '', bairro: '', cidade: 'Sorocaba - SP' })
      setPhoto('')
      setCoords(null)
      await loadPets()
      setScreen('feed')
    }
  }

  const filteredPets = useMemo(() => pets.filter(p =>
    `${p.nome_pet} ${p.bairro || ''} ${p.cidade || ''} ${p.especie || ''}`.toLowerCase().includes(search.toLowerCase())
  ), [pets, search])

  const go = (next) => { setNotice(''); setScreen(next) }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <button className="brand" onClick={() => go(session ? 'feed' : 'login')} aria-label="Página inicial">
          <span className="brand-mark"><PawPrint size={23} /></span>
          <span><strong>petfinder</strong><small>COMUNIDADE</small></span>
        </button>
        <div className="top-actions">
          {session ? <><span className="user-pill"><span className="online-dot" /> Conectado</span><button className="icon-button" onClick={logout} title="Sair"><LogOut size={18}/></button></> : <span className="safe-label"><ShieldCheck size={15}/> Rede de cuidado</span>}
        </div>
      </header>

      {notice && <div className="notice"><AlertCircle size={17}/><span>{notice}</span><button onClick={() => setNotice('')}><X size={16}/></button></div>}

      {screen === 'login' && (
        <main className="auth-layout">
          <section className="hero-panel">
            <div className="eyebrow"><span className="eyebrow-dot"/> UMA COMUNIDADE QUE CUIDA</div>
            <h1>Todo pet merece<br/><em>voltar para casa.</em></h1>
            <p>Conectamos pessoas do bairro para encontrar animais perdidos. Uma foto, uma localização e muitas pessoas dispostas a ajudar.</p>
            <div className="hero-stats"><div><strong>01</strong><span>Compartilhe</span></div><div><strong>02</strong><span>Mobilize</span></div><div><strong>03</strong><span>Reencontre</span></div></div>
            <div className="hero-paw"><PawPrint size={150}/></div>
          </section>
          <section className="auth-card">
            <div className="card-icon"><PawPrint size={25}/></div>
            <span className="section-kicker">{mode === 'login' ? 'BEM-VINDO DE VOLTA' : 'FAÇA PARTE DA REDE'}</span>
            <h2>{mode === 'login' ? 'Entre na comunidade' : 'Crie sua conta'}</h2>
            <p className="muted">A ajuda que um pet precisa pode começar por você.</p>
            <form onSubmit={handleAuth} className="form-stack">
              {mode === 'register' && <label>Seu nome<div className="input-wrap"><User size={17}/><input required value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Como podemos te chamar?"/></div></label>}
              <label>E-mail<div className="input-wrap"><Mail size={17}/><input type="email" required value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="voce@email.com"/></div></label>
              <label>Senha<div className="input-wrap"><Lock size={17}/><input type="password" minLength="6" required value={form.password} onChange={e => setForm({...form, password:e.target.value})} placeholder="Mínimo de 6 caracteres"/></div></label>
              <button className="primary-button full" disabled={loading}>{loading ? <LoaderCircle className="spin" size={18}/> : mode === 'login' ? 'Entrar na conta' : 'Criar minha conta'} <ArrowRight size={18}/></button>
            </form>
            <div className="switch-auth">{mode === 'login' ? 'Ainda não tem uma conta?' : 'Já possui cadastro?'} <button onClick={() => {setMode(mode === 'login' ? 'register' : 'login');setNotice('')}}>{mode === 'login' ? 'Cadastre-se' : 'Fazer login'}</button></div>
            {!hasSupabaseConfig && <div className="demo-note"><span className="demo-dot"/> Prévia do protótipo • Configure o Supabase para ativar a autenticação.</div>}
            <button className="preview-link" onClick={() => go('feed')}>Explorar o mural de demonstração <ArrowRight size={15}/></button>
          </section>
        </main>
      )}

      {screen === 'feed' && (
        <main className="content-layout">
          <section className="feed-heading">
            <div><span className="section-kicker">MURAL DA COMUNIDADE</span><h1>Vamos ajudar a <em>encontrar?</em></h1><p>Alertas de animais que precisam voltar para casa.</p></div>
            <button className="primary-button publish-top" onClick={() => go('publish')}><Plus size={18}/> Publicar alerta</button>
          </section>
          <div className="feed-toolbar"><div className="search-wrap"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome, bairro ou cidade..."/></div><span className="result-count">{filteredPets.length} {filteredPets.length === 1 ? 'alerta' : 'alertas'} no mural</span></div>
          <div className="pet-grid">
            {filteredPets.map((pet, i) => <article className="pet-card" key={pet.id}>
              <div className={`pet-photo pet-photo-${i % 3}`}>
                {pet.foto_base64 ? <img src={pet.foto_base64} alt={pet.nome_pet}/> : <div className="pet-placeholder"><PawPrint size={54}/><span>{pet.especie || 'Pet perdido'}</span></div>}
                <span className="lost-badge"><span/> {pet.status || 'Perdido'}</span>
              </div>
              <div className="pet-info"><div className="pet-title-row"><div><h3>{pet.nome_pet}</h3><span className="pet-type">{pet.especie || 'Animal de estimação'}</span></div><span className="pet-initials">{pet.initials || (pet.nome_pet || 'P').slice(0,2).toUpperCase()}</span></div>
                <p>{pet.descricao || 'Ajude a compartilhar este alerta com pessoas da região.'}</p>
                <div className="pet-location"><MapPin size={15}/><span>{[pet.bairro, pet.cidade].filter(Boolean).join(' • ') || 'Localização não informada'}</span></div>
                {pet.latitude && pet.longitude && <a className="map-link" href={`https://www.google.com/maps?q=${pet.latitude},${pet.longitude}`} target="_blank" rel="noreferrer">Ver localização no mapa <ArrowRight size={14}/></a>}
              </div>
            </article>)}
            {filteredPets.length === 0 && <div className="empty-state"><Search size={30}/><h3>Nenhum alerta encontrado</h3><p>Tente buscar por outro nome ou bairro.</p></div>}
          </div>
          <div className="community-banner"><div className="banner-icon"><Heart size={22}/></div><div><strong>Compartilhar também é ajudar.</strong><p>Avise seus vizinhos e amplie as chances de reencontro.</p></div><span className="banner-paw"><PawPrint size={65}/></span></div>
        </main>
      )}

      {screen === 'publish' && (
        <main className="content-layout publish-layout">
          <button className="back-link" onClick={() => go('feed')}>← Voltar ao mural</button>
          <div className="publish-heading"><span className="section-kicker">NOVO ALERTA</span><h1>Vamos encontrar <em>esse amigo.</em></h1><p>Conte à comunidade como reconhecer seu pet.</p></div>
          <form className="publish-form" onSubmit={publishAlert}>
            <div className="form-main">
              <div className="form-panel">
                <h3><span>01</span> Sobre o animal</h3>
                <label>Nome do pet<input required value={petForm.nome_pet} onChange={e => setPetForm({...petForm,nome_pet:e.target.value})} placeholder="Ex.: Bob, Mel, Nina..."/></label>
                <label>Tipo de animal<select value={petForm.especie} onChange={e => setPetForm({...petForm,especie:e.target.value})}><option>Cachorro</option><option>Gato</option><option>Outro</option></select></label>
                <label>Características e informações<textarea rows="4" value={petForm.descricao} onChange={e => setPetForm({...petForm,descricao:e.target.value})} placeholder="Cor, porte, coleira, onde foi visto pela última vez..."/></label>
              </div>
              <div className="form-panel">
                <h3><span>02</span> Onde foi visto?</h3>
                <label>Bairro<input required value={petForm.bairro} onChange={e => setPetForm({...petForm,bairro:e.target.value})} placeholder="Nome do bairro"/></label>
                <label>Cidade<input value={petForm.cidade} onChange={e => setPetForm({...petForm,cidade:e.target.value})} placeholder="Cidade - UF"/></label>
                <button type="button" className={`location-button ${coords ? 'located' : ''}`} onClick={getLocation}>{coords ? <CheckCircle2 size={18}/> : <LocateFixed size={18}/>} {coords ? 'Localização adicionada' : 'Adicionar minha localização GPS'}</button>
                {coords && <small className="coords-text">{coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}</small>}
              </div>
            </div>
            <div className="form-panel photo-panel">
              <h3><span>03</span> Foto do pet</h3>
              <div className="photo-upload">
                {photo ? <img src={photo} alt="Prévia do pet"/> : <div className="upload-placeholder"><ImagePlus size={30}/><strong>Uma foto ajuda muito!</strong><span>Adicione uma imagem nítida do animal.</span></div>}
                <div className="upload-actions"><button type="button" className="secondary-button" onClick={choosePhoto}><Camera size={17}/> Abrir câmera</button><label className="secondary-button file-label"><ImagePlus size={17}/> Escolher arquivo<input type="file" accept="image/*" onChange={e => {const f=e.target.files?.[0];if(f){const reader=new FileReader();reader.onload=()=>setPhoto(reader.result);reader.readAsDataURL(f)}}}/></label></div>
              </div>
            </div>
            <div className="form-footer"><p><ShieldCheck size={16}/> Seus dados serão usados para divulgar o alerta à comunidade.</p><button className="primary-button" disabled={loading}>{loading ? <LoaderCircle className="spin" size={18}/> : <><Plus size={18}/> Publicar alerta</>}</button></div>
          </form>
        </main>
      )}

      <footer className="footer"><span>© 2026 PetFinder Comunidade</span><span>Feito com <Heart size={13} fill="currentColor"/> para quem ama os animais</span></footer>
      {screen !== 'login' && <nav className="mobile-nav"><button className={screen === 'feed' ? 'active' : ''} onClick={() => go('feed')}><PawPrint size={19}/>Mural</button><button className={screen === 'publish' ? 'active' : ''} onClick={() => go('publish')}><Plus size={19}/>Publicar</button>{session && <button onClick={logout}><LogOut size={18}/>Sair</button>}</nav>}
    </div>
  )
}

export default App
