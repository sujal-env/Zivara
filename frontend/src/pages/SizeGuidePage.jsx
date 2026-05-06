import { motion } from 'framer-motion';

const ringGuide = [
  { size: 'UK H / US 4', diameter: '14.8mm', circumference: '46.5mm' },
  { size: 'UK J / US 5', diameter: '15.7mm', circumference: '49.3mm' },
  { size: 'UK L / US 6', diameter: '16.5mm', circumference: '51.9mm' },
  { size: 'UK N / US 7', diameter: '17.3mm', circumference: '54.4mm' },
  { size: 'UK P / US 8', diameter: '18.2mm', circumference: '57.2mm' },
  { size: 'UK R / US 9', diameter: '19.0mm', circumference: '59.7mm' },
  { size: 'UK T / US 10', diameter: '19.8mm', circumference: '62.3mm' },
];

const braceletGuide = [
  { size: 'XS', wrist: '5.5"–6"', length: '6.5"' },
  { size: 'S', wrist: '6"–6.5"', length: '7"' },
  { size: 'M', wrist: '6.5"–7"', length: '7.5"' },
  { size: 'L', wrist: '7"–7.5"', length: '8"' },
  { size: 'XL', wrist: '7.5"–8"', length: '8.5"' },
];

const necklaceGuide = [
  { length: '14" (35cm)', style: 'Choker', sits: 'Tight at base of neck' },
  { length: '16" (41cm)', style: 'Collar', sits: 'At collarbone' },
  { length: '18" (46cm)', style: 'Princess', sits: 'Below collarbone' },
  { length: '20" (51cm)', style: 'Matinee', sits: 'Mid-chest' },
  { length: '24" (61cm)', style: 'Opera', sits: 'Below bust' },
  { length: '30"+', style: 'Rope', sits: 'Below the bust / longer' },
];

export default function SizeGuidePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-14">
        <p className="section-subtitle">Find Your Perfect Fit</p>
        <h1 className="section-title text-4xl">Size Guide</h1>
        <p className="font-sans text-sm text-luxury-gray max-w-md mx-auto mt-4 leading-relaxed">
          Use our guide to find the right size for rings, bracelets, and necklaces. When in doubt, our experts are happy to help.
        </p>
      </motion.div>

      {/* How to Measure */}
      <section className="bg-pink-50 p-8 mb-12">
        <h2 className="font-serif text-2xl text-luxury-black mb-4">How to Measure</h2>
        <div className="grid sm:grid-cols-3 gap-6 text-sm font-sans">
          {[
            { num: '01', title: 'Rings', steps: ['Wrap a thin strip of paper around your finger', 'Mark where the paper meets', 'Measure the length in mm', 'Match to the diameter column below'] },
            { num: '02', title: 'Bracelets', steps: ['Wrap a measuring tape around your wrist', 'Note the measurement', 'Add 1–1.5cm for comfort', 'Match to wrist size below'] },
            { num: '03', title: 'Necklaces', steps: ['Hold a measuring tape at the front of your neck', 'Drape it to your desired length', 'Use the necklace guide below', 'Consider your neckline'] },
          ].map(item => (
            <div key={item.num}>
              <p className="font-serif text-3xl text-rose-gold-300 mb-2">{item.num}</p>
              <h3 className="font-sans font-semibold text-luxury-black uppercase tracking-widest text-xs mb-3">{item.title}</h3>
              <ol className="space-y-1.5">
                {item.steps.map((s, i) => (
                  <li key={i} className="text-luxury-gray flex gap-2">
                    <span className="text-rose-gold-400 flex-shrink-0">{i + 1}.</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* Ring Size Chart */}
      <section className="mb-12">
        <h2 className="font-serif text-2xl text-luxury-black mb-5">Ring Size Chart</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-sans border-collapse">
            <thead>
              <tr className="bg-luxury-black text-white">
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Size (UK/US)</th>
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Inner Diameter</th>
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Circumference</th>
              </tr>
            </thead>
            <tbody>
              {ringGuide.map((row, i) => (
                <tr key={row.size} className={i % 2 === 0 ? 'bg-white' : 'bg-pink-50'}>
                  <td className="px-5 py-3 text-luxury-black font-medium">{row.size}</td>
                  <td className="px-5 py-3 text-luxury-gray">{row.diameter}</td>
                  <td className="px-5 py-3 text-luxury-gray">{row.circumference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bracelet Size Chart */}
      <section className="mb-12">
        <h2 className="font-serif text-2xl text-luxury-black mb-5">Bracelet Size Chart</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-sans border-collapse">
            <thead>
              <tr className="bg-luxury-black text-white">
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Size</th>
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Wrist Size</th>
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Bracelet Length</th>
              </tr>
            </thead>
            <tbody>
              {braceletGuide.map((row, i) => (
                <tr key={row.size} className={i % 2 === 0 ? 'bg-white' : 'bg-pink-50'}>
                  <td className="px-5 py-3 text-luxury-black font-medium">{row.size}</td>
                  <td className="px-5 py-3 text-luxury-gray">{row.wrist}</td>
                  <td className="px-5 py-3 text-luxury-gray">{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Necklace Length Guide */}
      <section className="mb-12">
        <h2 className="font-serif text-2xl text-luxury-black mb-5">Necklace Length Guide</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-sans border-collapse">
            <thead>
              <tr className="bg-luxury-black text-white">
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Length</th>
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Style Name</th>
                <th className="px-5 py-3 text-left text-xs uppercase tracking-widest font-medium">Where It Sits</th>
              </tr>
            </thead>
            <tbody>
              {necklaceGuide.map((row, i) => (
                <tr key={row.length} className={i % 2 === 0 ? 'bg-white' : 'bg-pink-50'}>
                  <td className="px-5 py-3 text-luxury-black font-medium">{row.length}</td>
                  <td className="px-5 py-3 text-rose-gold-500">{row.style}</td>
                  <td className="px-5 py-3 text-luxury-gray">{row.sits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="bg-cream border border-pink-100 p-6 text-center">
        <p className="font-sans text-sm text-luxury-gray">
          Still unsure? <a href="/contact" className="text-rose-gold-500 hover:underline">Contact our experts</a> — we're happy to help you find the perfect fit.
        </p>
      </div>
    </div>
  );
}
