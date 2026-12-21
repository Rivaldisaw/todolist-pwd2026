// Dekorasi gelombang di bagian bawah halaman (sesuai gambar referensi).
export default function Waves() {
  return (
    <div className="waves" aria-hidden="true">
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path
          className="wave-back"
          d="M0,80 C240,20 480,20 720,60 C960,100 1200,100 1440,40 L1440,200 L0,200 Z"
        />
        <path
          className="wave-front"
          d="M0,130 C240,90 480,90 720,120 C960,150 1200,150 1440,110 L1440,200 L0,200 Z"
        />
      </svg>
    </div>
  )
}
