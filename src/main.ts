import './style.css'
import { connectEthereum } from './ethereum'
import { decodeOffer, encodeOffer, offerRate, validateAmount, validateSaseulAddress, type Direction, type SwapOffer } from './domain'

const app = document.querySelector<HTMLDivElement>('#app')!
let ethAddress = ''
let direction: Direction = 'SELL_SL'

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="/" aria-label="홈"><span class="mark">⇄</span><span>SL Swap</span></a>
    <button id="wallet" class="wallet">Ethereum 연결</button>
  </header>
  <main>
    <section class="hero">
      <p class="eyebrow">PEER TO PEER · NON-CUSTODIAL</p>
      <h1>SL을 더 가까이,<br><em>교환은 당사자끼리.</em></h1>
      <p>운영자가 자산이나 개인키를 보관하지 않는 SASEUL SL · Ethereum USDT 교환 도구입니다.</p>
    </section>
    <section class="swap-card" aria-labelledby="swap-title">
      <div class="card-head"><div><p class="label">새 교환 제안</p><h2 id="swap-title">얼마를 교환할까요?</h2></div><span class="badge">수수료 0</span></div>
      <div class="tabs" role="tablist">
        <button class="tab active" data-direction="SELL_SL">SL 보내기</button>
        <button class="tab" data-direction="BUY_SL">SL 받기</button>
      </div>
      <form id="offer-form">
        <label class="asset-field"><span>SL 수량</span><div><input id="sl" inputmode="decimal" placeholder="0.00" required><strong>SL</strong></div></label>
        <div class="connector"><span>↓</span><small>직접 정한 비율</small></div>
        <label class="asset-field"><span>USDT 수량</span><div><input id="usdt" inputmode="decimal" placeholder="0.00" required><strong>USDT</strong></div></label>
        <p id="rate" class="rate">수량을 입력하면 교환 비율이 표시됩니다.</p>
        <label class="text-field"><span>SASEUL 주소</span><input id="saseul" autocomplete="off" placeholder="SL을 보내거나 받을 주소" required></label>
        <label class="text-field"><span>제안 유효기간</span><select id="expiry"><option value="1">1시간</option><option value="6">6시간</option><option value="24" selected>24시간</option><option value="72">3일</option></select></label>
        <label class="check"><input id="notice" type="checkbox" required><span>이 서비스가 개인키를 요구하지 않으며, 현재 버전은 제안 공유용 테스트 버전임을 확인했습니다.</span></label>
        <button class="primary" type="submit">교환 제안 링크 만들기</button>
        <p id="message" class="message" role="status"></p>
      </form>
    </section>
    <section id="shared" class="shared hidden"></section>
    <section class="principles">
      <article><span>01</span><h3>직접 보관</h3><p>개인키와 자산은 언제나 본인의 지갑에 둡니다.</p></article>
      <article><span>02</span><h3>서로 확인</h3><p>주소, 수량, 네트워크를 당사자가 직접 확인합니다.</p></article>
      <article><span>03</span><h3>안전한 출시</h3><p>감사된 양 체인 계약 전에는 자산 잠금을 제공하지 않습니다.</p></article>
    </section>
    <aside class="warning"><strong>현재는 테스트 버전입니다.</strong><p>공유 링크는 서명된 주문이 아니며 송금 지시도 아닙니다. 모르는 상대에게 먼저 자산을 보내지 마세요.</p></aside>
  </main>
  <footer><span>SL Swap · Community utility</span><span>Ethereum USDT</span></footer>`

const walletButton = document.querySelector<HTMLButtonElement>('#wallet')!
const message = document.querySelector<HTMLParagraphElement>('#message')!
walletButton.addEventListener('click', async () => {
  try {
    ethAddress = await connectEthereum()
    walletButton.textContent = `${ethAddress.slice(0, 6)}…${ethAddress.slice(-4)}`
    message.textContent = 'Ethereum 지갑이 연결되었습니다.'
  } catch (error) { message.textContent = error instanceof Error ? error.message : '연결에 실패했습니다.' }
})

document.querySelectorAll<HTMLButtonElement>('.tab').forEach((tab) => tab.addEventListener('click', () => {
  direction = tab.dataset.direction as Direction
  document.querySelectorAll('.tab').forEach((item) => item.classList.remove('active'))
  tab.classList.add('active')
}))

const slInput = document.querySelector<HTMLInputElement>('#sl')!
const usdtInput = document.querySelector<HTMLInputElement>('#usdt')!
const rate = document.querySelector<HTMLParagraphElement>('#rate')!
function updateRate() {
  if (validateAmount(slInput.value) && validateAmount(usdtInput.value)) {
    rate.textContent = `1 SL = ${offerRate({ slAmount: slInput.value, usdtAmount: usdtInput.value }).toLocaleString(undefined, { maximumFractionDigits: 8 })} USDT`
  } else rate.textContent = '수량을 입력하면 교환 비율이 표시됩니다.'
}
slInput.addEventListener('input', updateRate)
usdtInput.addEventListener('input', updateRate)

document.querySelector<HTMLFormElement>('#offer-form')!.addEventListener('submit', async (event) => {
  event.preventDefault()
  const saseulAddress = document.querySelector<HTMLInputElement>('#saseul')!.value.trim()
  if (!validateAmount(slInput.value) || !validateAmount(usdtInput.value)) return void (message.textContent = '올바른 수량을 입력해 주세요.')
  if (!validateSaseulAddress(saseulAddress)) return void (message.textContent = 'SASEUL 주소 형식을 확인해 주세요.')
  if (!ethAddress) return void (message.textContent = '먼저 Ethereum 지갑을 연결해 주세요.')
  const hours = Number(document.querySelector<HTMLSelectElement>('#expiry')!.value)
  const offer: SwapOffer = {
    version: 1, id: crypto.randomUUID(), direction, slAmount: slInput.value, usdtAmount: usdtInput.value,
    saseulAddress, ethereumAddress: ethAddress, expiresAt: Date.now() + hours * 3_600_000,
    network: 'ethereum', createdAt: Date.now()
  }
  const url = `${location.origin}${location.pathname}#offer=${encodeOffer(offer)}`
  await navigator.clipboard?.writeText(url)
  message.textContent = '링크를 복사했습니다. 상대방이 내용을 다시 확인해야 합니다.'
  renderOffer(offer, url)
})

function renderOffer(offer: SwapOffer, url = location.href) {
  const shared = document.querySelector<HTMLElement>('#shared')!
  shared.classList.remove('hidden')
  shared.innerHTML = `<p class="label">공유된 교환 제안</p><h2>${offer.slAmount} SL <span>⇄</span> ${offer.usdtAmount} USDT</h2>
    <dl><div><dt>방향</dt><dd>${offer.direction === 'SELL_SL' ? '제안자가 SL을 보냄' : '제안자가 SL을 받음'}</dd></div><div><dt>만료</dt><dd>${new Date(offer.expiresAt).toLocaleString()}</dd></div><div><dt>Ethereum</dt><dd>${offer.ethereumAddress}</dd></div><div><dt>SASEUL</dt><dd>${offer.saseulAddress}</dd></div></dl>
    <button id="copy-offer" class="secondary">제안 링크 복사</button><p>아직 온체인 잠금 또는 결제가 생성되지 않았습니다.</p>`
  document.querySelector<HTMLButtonElement>('#copy-offer')!.onclick = async () => { await navigator.clipboard.writeText(url) }
  shared.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const encoded = location.hash.startsWith('#offer=') ? location.hash.slice(7) : ''
if (encoded) {
  try { renderOffer(decodeOffer(encoded)) } catch { message.textContent = '공유 링크를 읽을 수 없습니다.' }
}
