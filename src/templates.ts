import { Template } from './types';

export const TEMPLATES: Template[] = [
  {
    id: 'profile-card',
    name: 'Bento Profile Card',
    description: '최신 웹 디자인 트렌드의 미니멀하고 기하학적인 프로필 카드 레이아웃입니다.',
    code: `<style>
/* Bento Grid Layout Configuration */
body {
  font-family: 'Inter', system-ui, sans-serif;
  background-color: #0f172a;
  color: #f8fafc;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
  padding: 1.5rem;
}

.bento-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  max-width: 480px;
  width: 100%;
}

.card {
  background: rgba(30, 41, 59, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 1.25rem;
  padding: 1.25rem;
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.card:hover {
  transform: translateY(-4px);
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 10px 25px rgba(99, 102, 241, 0.15);
}

/* Specific Card Styling */
.profile-card {
  grid-column: span 2;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  background: linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.9) 100%);
}

.avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.avatar {
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.15);
}

.status-dot {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 0.85rem;
  height: 0.85rem;
  background-color: #10b981;
  border: 2px solid #0f172a;
  border-radius: 50%;
}

.profile-info h1 {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 0.25rem 0;
  letter-spacing: -0.025em;
  color: #ffffff;
}

.profile-info .role {
  font-size: 0.875rem;
  color: #94a3b8;
  margin: 0;
}

.meta-card {
  grid-column: span 1;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 1rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.border-left {
  border-left: 1px solid rgba(255, 255, 255, 0.08);
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: #38bdf8;
}

.stat-label {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #64748b;
  margin-top: 0.25rem;
}

.text-card {
  grid-column: span 2;
}

.text-card h2, .skills-card h2 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.75rem 0;
  color: #e2e8f0;
}

.text-card p {
  font-size: 0.875rem;
  color: #94a3b8;
  line-height: 1.6;
  margin: 0;
}

.skills-card {
  grid-column: span 2;
}

.tag-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 9999px;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: #cbd5e1;
}

.tag:hover {
  background: rgba(99, 102, 241, 0.15);
  border-color: rgba(99, 102, 241, 0.3);
  color: #a5b4fc;
}

.link-card {
  grid-column: span 2;
  text-align: center;
  padding: 0.75rem;
}

.btn-primary {
  display: inline-block;
  background: #6366f1;
  color: white;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 600;
  padding: 0.65rem 1.5rem;
  border-radius: 0.75rem;
  width: calc(100% - 3rem);
  box-sizing: border-box;
  text-align: center;
  box-shadow: 0 4px 10px rgba(99, 102, 241, 0.2);
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: #4f46e5;
  transform: translateY(-1px);
  box-shadow: 0 6px 15px rgba(99, 102, 241, 0.3);
}
</style>

<div class="bento-container">
  <div class="card profile-card">
    <div class="avatar-wrapper">
      <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" alt="Avatar" class="avatar" />
      <span class="status-dot"></span>
    </div>
    <div class="profile-info">
      <h1>김서현</h1>
      <p class="role">UI/UX Designer & Developer</p>
    </div>
  </div>

  <div class="card meta-card flex-row">
    <div class="stat-item">
      <span class="stat-number">12+</span>
      <span class="stat-label font-mono">Projects</span>
    </div>
    <div class="stat-item border-left">
      <span class="stat-number">4.9</span>
      <span class="stat-label font-mono">Rating</span>
    </div>
  </div>

  <div class="card text-card">
    <h2>About Me</h2>
    <p>아름다운 타이포그래피와 사용자 중심의 인터랙터블한 디지털 웹 경험을 만드는 것을 선호합니다. HTML과 CSS의 무궁무진한 정교함을 사랑합니다.</p>
  </div>

  <div class="card skills-card">
    <h2>My Core Stack</h2>
    <div class="tag-container">
      <span class="tag">HTML5 / CSS3</span>
      <span class="tag">TailwindCSS</span>
      <span class="tag">TypeScript</span>
      <span class="tag">Figma</span>
    </div>
  </div>

  <div class="card link-card">
    <a href="#" class="btn-primary">포트폴리오 자세히 보기</a>
  </div>
</div>`
  },
  {
    id: 'glass-card',
    name: 'Glassmorphism Billing Card',
    description: '반투명 아크릴 및 백그라운드 블러 효과를 가미한 파이낸셜 결제 카드입니다.',
    code: `<style>
body {
  font-family: 'Inter', system-ui, sans-serif;
  background-image: radial-gradient(circle at 10% 20%, rgb(43, 85, 134) 0%, rgb(18, 33, 51) 90%);
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
  padding: 1rem;
}

.card-wrap {
  width: 100%;
  max-width: 380px;
}

.glass-card {
  position: relative;
  background: rgba(255, 255, 255, 0.08); /* Transparent base */
  border: 1px solid rgba(255, 255, 255, 0.15); /* Glass edge reflective border */
  border-radius: 1.5rem;
  padding: 1.75rem;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3),
              inset 0 1px 0 rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  color: #fff;
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.glass-card:hover {
  transform: scale(1.03) rotate(-1deg);
  border-color: rgba(255, 255, 255, 0.3);
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.4),
              inset 0 2px 0 rgba(255, 255, 255, 0.4);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
}

.card-chip {
  width: 42px;
  height: 32px;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border-radius: 6px;
  box-shadow: inset 0 1px 3px rgba(255, 255, 255, 0.3);
}

.card-network {
  font-weight: 700;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.card-number {
  font-size: 1.35rem;
  letter-spacing: 0.08em;
  margin-bottom: 2.5rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.card-footer {
  display: flex;
  justify-content: space-between;
}

.label {
  display: block;
  font-size: 0.625rem;
  color: rgba(255, 255, 255, 0.4);
  letter-spacing: 0.1em;
  margin-bottom: 0.25rem;
}

.value {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: uppercase;
}
</style>

<div class="card-wrap">
  <div class="glass-card">
    <div class="card-top">
      <div class="card-chip"></div>
      <div class="card-network">Premium Pass</div>
    </div>
    
    <div class="card-number font-mono">4532 9402 1184 7603</div>
    
    <div class="card-footer">
      <div class="card-holder">
        <span class="label font-mono">CARD HOLDER</span>
        <span class="value">Park Ji-Hoon</span>
      </div>
      <div class="card-expiry">
        <span class="label font-mono">EXPIRES</span>
        <span class="value">08 / 29</span>
      </div>
    </div>
  </div>
</div>`
  },
  {
    id: 'badge-compact',
    name: 'Minimal Pricing Widget',
    description: '작동이 즉시 연동되는 우아하고 컴팩트한 요금제 위젯 레이아웃입니다.',
    code: `<style>
body {
  font-family: 'Inter', system-ui, sans-serif;
  background-color: #fafafa;
  color: #171717;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
}

.pricing-card {
  background: white;
  border: 1px solid #e5e5e5;
  border-radius: 1.5rem;
  padding: 1.75rem;
  width: 100%;
  max-width: 320px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
  transition: all 0.25s ease;
}

.pricing-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 40px rgba(23, 23, 23, 0.08);
  border-color: #d4d4d4;
}

.pill {
  background: #f4f4f5;
  color: #27272a;
  font-size: 0.65rem;
  font-weight: 600;
  padding: 0.25rem 0.6rem;
  border-radius: 9999px;
  display: inline-block;
  margin-bottom: 0.75rem;
}

.pricing-card h3 {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.price {
  margin-bottom: 1.5rem;
  display: flex;
  align-items: baseline;
}

.currency {
  font-size: 1rem;
  font-weight: 600;
  color: #52525b;
}

.amount {
  font-size: 2.25rem;
  font-weight: 800;
  color: #09090b;
  line-height: 1;
}

.period {
  font-size: 0.85rem;
  color: #71717a;
  margin-left: 0.15rem;
}

.features {
  list-style: none;
  padding: 0;
  margin: 0 0 1.75rem 0;
  border-top: 1px solid #f4f4f5;
  padding-top: 1.25rem;
}

.features li {
  font-size: 0.875rem;
  color: #3f3f46;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.upgrade-btn {
  background: #09090b;
  color: white;
  border: none;
  font-size: 0.875rem;
  font-weight: 500;
  padding: 0.75rem;
  border-radius: 0.75rem;
  width: 100%;
  cursor: pointer;
  transition: background 0.15s ease;
}

.upgrade-btn:hover {
  background: #27272a;
}
</style>

<div class="pricing-card">
  <div class="header">
    <span class="pill">Most Popular</span>
    <h3>Pro Version</h3>
    <div class="price">
      <span class="currency font-mono">$</span>
      <span class="amount">29</span>
      <span class="period font-mono">/mo</span>
    </div>
  </div>
  
  <ul class="features">
    <li>⚡ 무제한 라이브 프리뷰</li>
    <li>🎯 실시간 요소 매핑 검사</li>
    <li>💾 최대 100개 저장 슬롯</li>
    <li>🛠️ 전용 고객 지원 메일</li>
  </ul>
  
  <button class="upgrade-btn">지금 시작하기</button>
</div>`
  }
];
