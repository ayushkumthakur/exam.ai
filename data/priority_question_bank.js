// Curated, deterministic expansion for the three priority exam families.
// These are original ADMIN_PRACTICE items, never official/verified PYQs.
const FACTS = {
  History: [
    ["The Revolt of 1857 began at Meerut.",true,"The uprising spread from Meerut in May 1857."],
    ["The Indian National Congress was founded in 1885.",true,"The INC was founded in 1885."],
    ["The Quit India Movement was launched in 1942.",true,"The movement was launched in August 1942."],
    ["The Dandi March took place in 1930.",true,"Gandhi's salt march culminated at Dandi in April 1930."],
    ["The Non-Cooperation Movement was launched in 1920.",true,"The movement was adopted by the Congress in 1920."],
    ["The Permanent Settlement was introduced under Lord Cornwallis in 1793.",true,"The Permanent Settlement dates to 1793."],
    ["The Battle of Plassey was fought in 1757.",true,"The Battle of Plassey took place in 1757."],
    ["Babur founded the Mughal Empire in India after the First Battle of Panipat in 1526.",true,"The First Battle of Panipat in 1526 established Babur's rule in north India."],
    ["The Harappan script has been conclusively deciphered.",false,"The Indus/Harappan script has not been conclusively deciphered."],
    ["The Simon Commission arrived in India in 1928.",true,"The Simon Commission arrived in 1928 and faced protests because it had no Indian members."],
    ["The Jallianwala Bagh massacre occurred in 1919.",true,"The massacre took place in Amritsar on 13 April 1919."],
    ["The Government of India Act, 1935 introduced provincial autonomy.",true,"Provincial autonomy was a key feature of the 1935 Act."],
  ],
  Geography: [
    ["The Tropic of Cancer passes through India.",true,"The Tropic of Cancer crosses eight Indian states."],
    ["The Narmada River generally flows westward into the Arabian Sea.",true,"The Narmada flows west through a rift valley toward the Arabian Sea."],
    ["The Western Ghats lie east of the Eastern Ghats.",false,"The Western Ghats lie along India's western side; the Eastern Ghats are farther east."],
    ["The Indian Standard Meridian is 82°30′ east longitude.",true,"Indian Standard Time is based on 82°30′ E longitude."],
    ["The Himalayas are young fold mountains.",true,"The Himalayas are geologically young fold mountains."],
    ["Black soil is associated with cotton cultivation in parts of India.",true,"Black regur soil retains moisture and is well suited to cotton in many regions."],
    ["The Thar Desert is located mainly in Rajasthan in India.",true,"Most of India's Thar Desert lies in western Rajasthan."],
    ["Chilika Lake is a freshwater lake.",false,"Chilika is a brackish-water coastal lagoon in Odisha."],
    ["The southwest monsoon is a major source of India's annual rainfall.",true,"The southwest monsoon supplies a large share of India's annual precipitation."],
    ["The Deccan Plateau lies entirely north of the Indo-Gangetic Plain.",false,"The Deccan Plateau is mainly south of the Indo-Gangetic Plain."],
    ["The Sundarbans contain extensive mangrove ecosystems.",true,"The Sundarbans are renowned for mangrove forests in the Ganga-Brahmaputra delta."],
    ["The Coromandel Coast is on the eastern coast of India.",true,"The Coromandel Coast is along the southeastern/eastern coast."],
  ],
  Polity: [
    ["The Constitution of India was adopted on 26 November 1949.",true,"The Constituent Assembly adopted the Constitution on 26 November 1949."],
    ["The Constitution of India came into force on 26 January 1950.",true,"The Constitution commenced on 26 January 1950."],
    ["Fundamental Rights are contained in Part III of the Constitution.",true,"Part III contains Fundamental Rights."],
    ["The Directive Principles of State Policy are contained in Part IV.",true,"Part IV contains the Directive Principles."],
    ["Fundamental Duties are listed in Part IVA of the Constitution.",true,"Part IVA contains Fundamental Duties."],
    ["A Money Bill can be introduced in either House of Parliament.",false,"A Money Bill can be introduced only in the Lok Sabha."],
    ["The Rajya Sabha is a permanent House and is not subject to dissolution.",true,"One-third of Rajya Sabha members retire every two years; the House is not dissolved."],
    ["The President of India is elected directly by all adult citizens.",false,"The President is elected indirectly by an electoral college."],
    ["Article 32 provides a constitutional remedy for enforcement of Fundamental Rights.",true,"Article 32 empowers citizens to approach the Supreme Court for Fundamental Rights enforcement."],
    ["The Supreme Court of India is provided for under Article 124.",true,"Article 124 provides for the establishment and constitution of the Supreme Court."],
    ["The Council of Ministers is collectively responsible to the Lok Sabha.",true,"Article 75(3) provides collective responsibility to the House of the People."],
    ["The Constitution describes India as a Union of States.",true,"Article 1 states that India, that is Bharat, shall be a Union of States."],
  ],
  Economics: [
    ["The Reserve Bank of India began operations in 1935.",true,"The RBI commenced operations on 1 April 1935."],
    ["The RBI is India's central bank.",true,"The Reserve Bank of India performs central-bank functions."],
    ["GDP measures the value of final goods and services produced within domestic territory over a period.",true,"GDP measures domestic production over a specified period."],
    ["Inflation is a sustained rise in the general price level.",true,"Inflation refers to a sustained increase in the general price level."],
    ["The repo rate is associated with RBI lending to banks against eligible collateral.",true,"Repo operations involve lending against eligible securities under the applicable framework."],
    ["The Securities and Exchange Board of India is India's central bank.",false,"SEBI regulates the securities market; the RBI is the central bank."],
    ["GST was introduced in India in 2017.",true,"India's GST regime commenced on 1 July 2017."],
    ["The fiscal deficit broadly measures expenditure in excess of receipts excluding borrowings.",true,"Fiscal deficit represents the government's borrowing requirement."],
    ["NITI Aayog replaced the Planning Commission in 2015.",true,"NITI Aayog was established in January 2015."],
    ["A direct tax is generally imposed directly on income or profits and its burden is not ordinarily shifted like an indirect tax.",true,"Direct taxes are levied directly on income/profits; economic incidence can still vary in practice."],
    ["A rise in the policy repo rate generally tightens monetary conditions, other things equal.",true,"Higher policy rates tend to raise borrowing costs and moderate demand."],
    ["Real GDP adjusts nominal GDP for changes in prices.",true,"Real GDP separates changes in production from changes in price levels."],
  ],
  Environment: [
    ["The Ramsar Convention concerns wetlands of international importance.",true,"The Ramsar Convention is an international framework for wetland conservation and wise use."],
    ["The Montreal Protocol addresses ozone-depleting substances.",true,"The Montreal Protocol controls substances that deplete the stratospheric ozone layer."],
    ["CITES regulates international trade in listed wild animals and plants.",true,"CITES seeks to ensure international trade does not threaten listed species' survival."],
    ["Biodiversity is commonly considered at genetic, species and ecosystem levels.",true,"These are three widely recognised levels of biodiversity."],
    ["Greenhouse gases absorb and re-emit outgoing infrared radiation.",true,"This process contributes to the greenhouse effect."],
    ["Biomagnification can increase contaminant concentration at higher trophic levels.",true,"Persistent contaminants may become more concentrated higher in a food chain."],
    ["The ozone layer is located mainly in the stratosphere.",true,"Most atmospheric ozone is concentrated in the stratosphere."],
    ["The main purpose of a national park is to permit unrestricted industrial extraction.",false,"National parks are protected areas with restrictions intended to conserve ecosystems and wildlife."],
    ["India's biodiversity hotspots include the Himalaya and Western Ghats-Sri Lanka regions.",true,"Both are recognised global biodiversity hotspots."],
    ["The Kyoto Protocol is an international agreement linked to greenhouse-gas emission commitments.",true,"The Kyoto Protocol established emission-reduction commitments for participating developed countries."],
    ["Eutrophication can result from excess nutrient inputs into water bodies.",true,"Excess nitrogen and phosphorus can drive algal blooms and oxygen depletion."],
    ["All renewable energy sources have zero environmental impacts throughout their life cycle.",false,"Renewables generally reduce certain impacts but can still have land, material and ecosystem effects."],
  ],
  GeneralAwareness: [
    ["The United Nations was founded in 1945.",true,"The UN officially came into existence on 24 October 1945."],
    ["The International Monetary Fund publishes the World Economic Outlook.",true,"The IMF publishes the World Economic Outlook."],
    ["The World Health Organization is a specialised agency of the United Nations.",true,"WHO is the UN specialised agency for international public health."],
    ["The headquarters of the World Health Organization is in Geneva.",true,"WHO headquarters is in Geneva, Switzerland."],
    ["The SI unit of electric current is the ampere.",true,"The ampere is the SI base unit of electric current."],
    ["The SI unit of force is the newton.",true,"Force is measured in newtons."],
    ["Plants use carbon dioxide during photosynthesis.",true,"Carbon dioxide is used to synthesise carbohydrates during photosynthesis."],
    ["Vitamin D can be synthesised in skin following suitable UVB exposure.",true,"UVB exposure enables vitamin D synthesis in the skin."],
    ["World Environment Day is observed on 5 June.",true,"World Environment Day is observed annually on 5 June."],
    ["The Bharat Ratna is India's highest civilian award.",true,"Bharat Ratna is India's highest civilian award."],
    ["The headquarters of the Reserve Bank of India is in Mumbai.",true,"The RBI's central office is in Mumbai."],
    ["UNESCO headquarters is located in Paris.",true,"UNESCO is headquartered in Paris, France."],
  ],
  RailwayPhysics: [
    ["The SI unit of force is the newton.",true,"One newton produces an acceleration of one metre per second squared in a one-kilogram mass."],
    ["The SI unit of electric current is the ampere.",true,"Electric current is measured in amperes."],
    ["Sound cannot travel through a perfect vacuum.",true,"Sound is a mechanical wave and needs a material medium."],
    ["A convex lens can converge parallel rays of light.",true,"A convex lens is a converging lens."],
    ["The SI unit of power is the watt.",true,"One watt equals one joule per second."],
    ["The resistance of an ohmic conductor is given by V divided by I at constant physical conditions.",true,"Ohm's law states V = IR."],
    ["The image formed by a plane mirror is virtual and erect.",true,"A plane mirror forms a virtual, erect image of the same size."],
    ["The approximate acceleration due to gravity near Earth's surface is 9.8 m/s².",true,"The value is approximately 9.8 metres per second squared."],
    ["In a series circuit, the same current passes through each component.",true,"A series circuit has a single path for charge flow."],
    ["The SI unit of frequency is hertz.",true,"One hertz means one cycle per second."],
    ["A fuse is connected in series with the circuit it protects.",true,"A fuse melts and breaks the circuit when excessive current flows."],
    ["The speed of light is greater in water than in vacuum.",false,"Light travels fastest in vacuum; it slows in material media."]
  ],
  RailwayChemistry: [
    ["The chemical symbol of sodium is Na.",true,"Na comes from the Latin name natrium."],
    ["The pH of a neutral aqueous solution at 25°C is approximately 7.",true,"At 25°C, neutral water has pH 7."],
    ["Rusting of iron requires oxygen and moisture.",true,"Rusting is an electrochemical corrosion process involving oxygen and water."],
    ["The chemical formula of common salt is NaCl.",true,"Sodium chloride is common table salt."],
    ["Carbon dioxide turns limewater milky.",true,"CO₂ reacts with calcium hydroxide to form insoluble calcium carbonate."],
    ["Graphite is an allotrope of carbon that conducts electricity.",true,"Delocalised electrons in graphite allow electrical conduction."],
    ["The atomic number of an element equals the number of protons in its nucleus.",true,"The proton count defines the atomic number."],
    ["Acids turn blue litmus paper red.",true,"This is a common indicator test for acids."],
    ["The gas generally released at the cathode during electrolysis of acidified water is oxygen.",false,"Hydrogen is released at the cathode; oxygen is released at the anode."],
    ["The chemical formula of baking soda is NaHCO₃.",true,"Sodium hydrogen carbonate is baking soda."],
    ["Metals generally form positive ions by losing electrons.",true,"Metal atoms commonly lose valence electrons to form cations."],
    ["The process of converting a liquid into vapour below its boiling point is evaporation.",true,"Evaporation occurs at the surface and can happen below boiling temperature."]
  ],
  RailwayLifeScience: [
    ["The structural and functional unit of the human kidney is the nephron.",true,"Nephrons filter blood and help form urine."],
    ["Photosynthesis in green plants mainly occurs in chloroplasts.",true,"Chlorophyll in chloroplasts captures light energy."],
    ["The human heart has four chambers.",true,"It has two atria and two ventricles."],
    ["Insulin is secreted by the pancreas.",true,"Beta cells in the pancreatic islets secrete insulin."],
    ["Red blood cells transport oxygen mainly through haemoglobin.",true,"Haemoglobin binds oxygen in red blood cells."],
    ["The largest organ of the human body is the skin.",true,"Skin is the body's largest organ by surface area and mass."],
    ["The functional unit of the nervous system is the neuron.",true,"Neurons transmit nerve impulses."],
    ["The human body normally has 46 chromosomes in a somatic cell.",true,"A typical human somatic cell contains 23 pairs of chromosomes."],
    ["Plants absorb most of the water used in photosynthesis through their leaves.",false,"Most water is absorbed by roots and transported to leaves."],
    ["The deficiency of vitamin C causes scurvy.",true,"Vitamin C deficiency can cause scurvy."],
    ["Bile is produced by the liver and stored in the gall bladder.",true,"The liver produces bile; the gall bladder stores and concentrates it."],
    ["The exchange of gases in human lungs occurs in the alveoli.",true,"Alveoli provide a large surface for gas exchange."]
  ],
  RailwayStaticGK: [
    ["The Constitution of India came into force on 26 January 1950.",true,"The Constitution commenced on Republic Day, 26 January 1950."],
    ["The national song of India is Vande Mataram.",true,"Vande Mataram is recognised as India's national song."],
    ["The headquarters of the Reserve Bank of India is in Mumbai.",true,"The RBI's central office is in Mumbai."],
    ["The Tropic of Cancer passes through eight Indian states.",true,"It crosses eight states in India."],
    ["The largest Indian state by area is Rajasthan.",true,"Rajasthan is India's largest state by area."],
    ["The first passenger train in India ran between Bombay and Thane in 1853.",true,"The first passenger train ran on 16 April 1853."],
    ["The headquarters of Indian Railways is in New Delhi.",true,"The Railway Board is headquartered in New Delhi."],
    ["The national animal of India is the tiger.",true,"The Bengal tiger is India's national animal."],
    ["The Sanchi Stupa is located in Madhya Pradesh.",true,"Sanchi is a major Buddhist monument in Madhya Pradesh."],
    ["The Dandi March took place in 1930.",true,"Gandhi's Salt March began in March 1930."],
    ["The Indian Standard Meridian is 82°30′ east longitude.",true,"Indian Standard Time is based on 82°30′ E."],
    ["The headquarters of UNESCO is in Geneva.",false,"UNESCO is headquartered in Paris, France."]
  ],
  RailwayCurrentAffairsNov: [
    ["The Union Cabinet approved continuation of the Stand-Up India Scheme until 31 March 2031.",true,"PIB reported the five-year continuation of the Stand-Up India Scheme on 11 November 2026."],
    ["The Credit Guarantee Fund for Micro Units scheme was approved for continuation until 31 March 2031.",true,"The Cabinet approved continuation of CGFMU for five years, as reported by PIB on 11 November 2026."],
    ["The VISTAR scheme is planned for the period 2026-27 to 2030-31.",true,"VISTAR stands for Viksit Bharat Initiative for Statistical Transformation, Analytics & Research."],
    ["A ₹14,500 crore viability-gap funding scheme was approved for 92 GWh of grid-scale energy storage systems.",true,"The Cabinet announcement was reported by PIB on 4 November 2026."],
    ["The Critical Mineral Processing capex support scheme has an outlay of ₹2,814 crore.",true,"The scheme focuses on domestic processing capacity for critical minerals including lithium and nickel."],
    ["India and the European Union concluded negotiations for India's association with Horizon Europe in November 2026.",true,"The Department of Science and Technology reported the conclusion of negotiations on 7 November 2026."],
    ["India administered more than one crore HPV vaccine doses in less than nine months, according to a PIB release on 23 November 2026.",true,"The milestone was reported by PIB on 23 November 2026."],
    ["Exercise Sea Vigil-26 was conducted as a pan-India coastal defence exercise during 11–19 November 2026.",true,"The Indian Navy led the fifth edition of Exercise Sea Vigil-26."],
    ["India's cheetah population was reported at 62 after four cubs were born in the wild in November 2026.",true,"PIB reported the birth of four cubs in the wild on 20 November 2026."],
    ["India's estimated merchandise and services exports during April–October 2026-27 were reported at US$568.84 billion.",true,"PIB reported an estimated 16.66 percent growth over April–October 2025-26 on 13 November 2026."],
    ["The India–New Zealand Free Trade Agreement entered into force on 20 October 2026.",true,"The agreement's entry into force was announced by PIB on 20 October 2026."],
    ["The 2026 India–Malaysia joint military exercise was named HARIMAU SHAKTI–VI.",true,"The exercise commenced in Malaysia in November 2026, according to PIB."],
  ],
  RailwayCurrentAffairs: [
    ["The 20th Asian Games in 2026 were hosted by Aichi-Nagoya in Japan.",true,"The 2026 Asian Games were held in Aichi-Nagoya, Japan."],
    ["India's PM E-DRIVE scheme supports electric mobility and charging infrastructure.",true,"The scheme supports electric vehicle adoption and charging infrastructure."],
    ["The National Supercomputing Mission is associated with expanding India's supercomputing capacity.",true,"The mission supports indigenous supercomputing infrastructure and capability."],
    ["The India-New Zealand Free Trade Agreement entered into force on 20 October 2026.",true,"The agreement entered into force on 20 October 2026."],
    ["The 2026 SAREX national maritime search and rescue exercise was conducted off Paradip.",true,"The Indian Coast Guard conducted SAREX-2026 off Paradip in October."],
    ["Exercise KAZIND-2026 was a joint military exercise between India and Kazakhstan.",true,"KAZIND is the India-Kazakhstan joint military exercise."],
    ["The 2026 India-UAE joint military exercise was named MOUNTAIN GUARDIAN.",true,"MOUNTAIN GUARDIAN 2026 commenced in Uttarakhand."],
    ["The 2026 Global Fintech Fest was held in Mumbai.",true,"The 7th Global Fintech Fest 2026 took place in Mumbai."],
    ["The 2026 Asian Games were hosted by New Delhi.",false,"The host was Aichi-Nagoya in Japan."],
    ["The PM-SETU scheme focuses on modernising Industrial Training Institutes.",true,"PM-SETU supports ITI modernisation and industry-aligned training."]
  ],
};

const BANKING_FACTS = [
  ["The RBI regulates monetary policy in India.",true,"The RBI is responsible for monetary policy under India's statutory framework."],
  ["The Cash Reserve Ratio is the share of a bank's net demand and time liabilities kept as cash balance with the RBI.",true,"CRR requires banks to maintain a specified cash balance with the RBI."],
  ["The Statutory Liquidity Ratio requires banks to maintain specified liquid assets.",true,"SLR is a prescribed proportion of NDTL held in eligible liquid assets."],
  ["DICGC deposit insurance generally covers eligible deposits up to ₹5 lakh per depositor per bank, including principal and interest.",true,"The current insurance limit is ₹5 lakh per depositor per bank, subject to DICGC rules."],
  ["SEBI is the principal regulator of India's securities market.",true,"SEBI regulates the securities market and protects investor interests."],
  ["NABARD is associated with agriculture and rural development finance.",true,"NABARD supports agriculture and rural development."],
  ["IRDAI regulates the insurance sector in India.",true,"IRDAI is the insurance-sector regulator."],
  ["PFRDA regulates and develops India's pension sector under its mandate.",true,"PFRDA oversees pension-sector development and regulation."],
  ["NEFT is a payment system operated by the Reserve Bank of India.",true,"NEFT is an RBI-operated electronic funds transfer system."],
  ["UPI was developed by the National Payments Corporation of India.",true,"NPCI developed and operates UPI."],
  ["RTGS is designed for real-time gross settlement of transactions.",true,"RTGS settles transfers individually in real time on a gross basis."],
  ["The repo rate is the rate at which commercial banks lend unsecured funds to retail borrowers.",false,"The policy repo rate concerns RBI lending to banks against eligible collateral; retail loan rates are separate."],
];

function makeOptions(correct, distractors, seed) {
  const answerText = String(correct);
  const values = [answerText, ...distractors.map(String)].filter((v, i, a) => a.indexOf(v) === i);
  const numeric = answerText.trim() !== "" && Number.isFinite(Number(answerText));
  const fillers = ["None of these", "Cannot be determined", "All of these", "Not enough information"];
  let bump = 1;
  while (values.length < 4) {
    const v = numeric ? fmt(Number(answerText) + bump * Math.max(1, Math.round(Math.abs(Number(answerText)) * 0.1))) : fillers[(seed + bump) % fillers.length];
    if (!values.includes(v)) values.push(v);
    bump++;
  }
  const options = values.slice(0, 4);
  const shift = ((seed % 4) + 4) % 4;
  const rotated = options.slice(shift).concat(options.slice(0, shift));
  return { options: rotated, answer: rotated.indexOf(answerText) };
}
function maskLabel(mask) {
  const parts = [1,2,4].filter(bit => mask & bit).map(bit => String(bit === 1 ? 1 : bit === 2 ? 2 : 3));
  if (parts.length === 0) return "None of the statements";
  if (parts.length === 3) return "All three statements";
  return parts.join(" and ") + " only";
}
function statementQuestions(examId, subject, topic, facts, limit, startSeed) {
  const rows = [];
  let serial = 0;
  const permutations = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  // Priority banks deliberately use one ordering per fact triple to avoid
  // inflated near-duplicates. Broad catalogue banks retain variants so every
  // syllabus section has enough practice coverage while those banks are audited.
  const variantsPerTriple = ['UPSC_CSE','UPSC_CSAT','SSC_CGL','SSC_CHSL','RBI_B'].includes(examId) ? 1 : 6;
  for (let a = 0; a < facts.length && rows.length < limit; a++) {
    for (let b = a + 1; b < facts.length && rows.length < limit; b++) {
      for (let d = b + 1; d < facts.length && rows.length < limit; d++) {
        const base = [facts[a], facts[b], facts[d]];
        for (let variant = 0; variant < variantsPerTriple && rows.length < limit; variant++) {
          const triple = permutations[variant].map(i => base[i]);
          const mask = (triple[0][1] ? 1 : 0) | (triple[1][1] ? 2 : 0) | (triple[2][1] ? 4 : 0);
          const wrongMasks = [];
          for (const m of [mask ^ 1, mask ^ 2, mask ^ 4, (mask + 3) % 8, (mask + 5) % 8, (mask + 6) % 8]) {
            if (m !== mask && !wrongMasks.includes(m)) wrongMasks.push(m);
          }
          const built = makeOptions(maskLabel(mask), wrongMasks.slice(0,3).map(maskLabel), startSeed + serial);
          const statementText = triple.map((f, i) => (i + 1) + ". " + f[0]).join("\n");
          rows.push({
            exam_id: examId, subject, topic, difficulty: "medium",
            text: "Consider the following statements:\n" + statementText + "\nWhich of the statements given above are correct?",
            options: built.options, answer: built.answer,
            explanation: triple.map((f,i) => "Statement " + (i+1) + " is " + (f[1] ? "correct. " : "incorrect. ") + f[2]).join(" "),
            concept: topic, tip: "Evaluate each statement independently before matching the correct combination.",
            source_type: "ADMIN_PRACTICE"
          });
          serial++;
        }
      }
    }
  }
  return rows;
}
function numericQuestion(examId, subject, topic, text, correct, distractors, explanation, concept, tip, seed, difficulty) {
  const built = makeOptions(correct, distractors, seed);
  return { exam_id: examId, subject, topic, difficulty: difficulty || "medium", text, options: built.options,
    answer: built.answer, explanation, concept, tip, source_type: "ADMIN_PRACTICE" };
}
function fmt(n) {
  if (Number.isInteger(n)) return String(n);
  return String(Math.round(n * 100) / 100);
}
function quantitativeQuestions(examId, subject, count, seedBase) {
  const rows = [];
  const topics = ["Percentage","Profit & Loss","Ratio & Proportion","Simple & Compound Interest","Averages","Time & Work","Time Speed Distance","Number System","Algebra","Data Interpretation"];
  for (let i = 0; i < count; i++) {
    const family = i % 10, k = Math.floor(i / 10), seed = seedBase + i;
    let topic = topics[family], text, correct, distractors, explanation, concept;
    if (family === 0) {
      const base = 200 + 20 * k, p = [5,10,15,20,25,30,35,40,45,50][k % 10];
      correct = base * p / 100; text = "What is " + p + "% of " + base + "?";
      distractors = [correct + p, correct - p, correct + 10];
      explanation = p + "% of " + base + " = " + base + " × " + p + "/100 = " + fmt(correct) + "."; concept = "Percentage calculation";
    } else if (family === 1) {
      const cp = 100 * (k + 2), p = 5 * (1 + (k % 8)); correct = cp * (100 + p) / 100;
      text = "An article costs ₹" + cp + ". If it is sold at a profit of " + p + "%, what is its selling price?";
      distractors = [cp * (100-p)/100, correct + 100, cp + p];
      explanation = "Selling price = cost price × (1 + profit rate) = ₹" + fmt(correct) + "."; concept = "Profit and loss";
    } else if (family === 2) {
      const a = 2 + (k % 7), b = 3 + ((k * 3) % 8), unit = 10 + (k % 25), total = (a+b)*unit;
      correct = Math.max(a,b) * unit;
      text = "₹" + total + " is divided in the ratio " + a + ":" + b + ". What is the larger share?";
      distractors = [Math.min(a,b)*unit, total/a, total/b];
      explanation = "Total parts = " + (a+b) + "; one part = ₹" + unit + ". The larger share is ₹" + fmt(correct) + "."; concept = "Ratio and proportion";
    } else if (family === 3) {
      const principal = 1000 + 250*k, rate = 4 + (k % 9), years = 1 + (k % 5);
      correct = principal * rate * years / 100;
      text = "Find the simple interest on ₹" + principal + " at " + rate + "% per annum for " + years + " year" + (years===1?"":"s") + ".";
      distractors = [principal*rate/100, principal*years/100, correct+rate*10];
      explanation = "Simple interest = PRT/100 = " + principal + " × " + rate + " × " + years + "/100 = ₹" + fmt(correct) + "."; concept = "Simple interest";
    } else if (family === 4) {
      const base = 8 + k*2, step = 2 + (k % 7), values = [base,base+step,base+2*step,base+3*step,base+4*step];
      correct = base + 2*step;
      text = "Find the average of " + values.join(", ") + ".";
      distractors = [correct+step, correct-step, values[0]+values[4]];
      explanation = "The five values form an arithmetic sequence; their mean is the middle value, " + fmt(correct) + "."; concept = "Arithmetic mean";
    } else if (family === 5) {
      const daysA = 6 + k, daysB = daysA * 2;
      correct = daysA * daysB / (daysA + daysB);
      text = "A can complete a job in " + daysA + " days and B in " + daysB + " days. How long will they take working together?";
      distractors = [daysA+daysB, Math.min(daysA,daysB), Math.max(daysA,daysB)/2];
      explanation = "Combined daily rate = 1/" + daysA + " + 1/" + daysB + " = 1/" + fmt(correct) + " job per day; time = " + fmt(correct) + " days."; concept = "Combined work rate";
    } else if (family === 6) {
      const speed = 30 + 5*(k % 15), time = 2 + (k % 6); correct = speed*time;
      text = "A vehicle travels at " + speed + " km/h for " + time + " hours. How far does it travel?";
      distractors = [speed+time, speed*(time+1), correct-speed];
      explanation = "Distance = speed × time = " + speed + " × " + time + " = " + fmt(correct) + " km."; concept = "Distance, speed and time";
    } else if (family === 7) {
      const a = 12 + 2*(k % 15), b = 18 + 3*((k*7) % 12);
      const gcd = (x,y) => y ? gcd(y,x%y) : x;
      correct = a*b/gcd(a,b);
      text = "Find the least common multiple (LCM) of " + a + " and " + b + ".";
      distractors = [a+b, gcd(a,b), a*b];
      explanation = "LCM × HCF = product of the two positive integers; the LCM is " + fmt(correct) + "."; concept = "Least common multiple";
    } else if (family === 8) {
      const x = 2 + (k % 25), a = 2 + (k % 8), b = 5 + ((k*7) % 35), c = a*x+b;
      correct = x; text = "Solve for x: " + a + "x + " + b + " = " + c + ".";
      distractors = [x+1, Math.max(0,x-1), x+2];
      explanation = a + "x = " + c + " − " + b + " = " + (a*x) + "; dividing by " + a + " gives x = " + x + "."; concept = "Linear equation";
    } else {
      const mp = 200 + 50*k, discount = 5 + 5*(k%8); correct = mp*(100-discount)/100;
      text = "The marked price of an item is ₹" + mp + ". What is its price after a discount of " + discount + "%?";
      distractors = [mp*discount/100, mp+mp*discount/100, correct+50];
      explanation = "Discount = ₹" + fmt(mp*discount/100) + "; price after discount = ₹" + fmt(correct) + "."; concept = "Discount";
    }
    if (examId === "RRB_NTPC" && k >= 10) {
      if (family === 0) {
        if (k === 10) {
          correct = 24.2; text = "A town's population rises by 20%, falls by 10% and then rises by 15%. Find the net percentage change.";
          distractors = [25, 22, 20]; explanation = "Using 100 as the base: 100 × 1.20 × 0.90 × 1.15 = 124.2, a 24.2% increase.";
        } else {
          correct = 10; text = "A town's population rises by 25%, falls by 20% and then rises by 10%. Find the net percentage change.";
          distractors = [12, 8, 15]; explanation = "Using 100 as the base: 100 × 1.25 × 0.80 × 1.10 = 110, a 10% increase.";
        }
      } else if (family === 1) {
        const cp = 2000, mp = 3000, d1 = k === 10 ? 10 : 15, d2 = k === 10 ? 20 : 10;
        correct = (mp * (1-d1/100) * (1-d2/100) / cp - 1) * 100;
        text = "An article costs ₹2,000. Its marked price is ₹3,000 and successive discounts of " + d1 + "% and " + d2 + "% are allowed. Find the profit percentage.";
        distractors = [5, 8, 14.75].filter(x => x !== correct);
        explanation = "Selling price = 3,000 × " + (1-d1/100) + " × " + (1-d2/100) + " = ₹" + fmt(mp*(1-d1/100)*(1-d2/100)) + ". Profit percentage = " + fmt(correct) + "%.";
      } else if (family === 2) {
        if (k === 10) {
          correct = 5000; text = "The incomes of A and B are in the ratio 5:7 and their expenditures are in the ratio 3:5. If each saves ₹2,000, find A's income.";
          distractors = [6000, 7000, 8000]; explanation = "Let incomes be 5x, 7x and expenditures 3y, 5y. Equal savings give 5x−3y=2,000 and 7x−5y=2,000. Subtracting gives x=1,000; A earns ₹5,000.";
        } else {
          correct = 3000; text = "The incomes of A and B are in the ratio 4:7 and their expenditures are in the ratio 2:5. If each saves ₹1,500, find A's income.";
          distractors = [2000, 2500, 3500]; explanation = "Let incomes be 4x, 7x and expenditures 2y, 5y. Equal savings give 4x−2y=1,500 and 7x−5y=1,500. Subtracting gives x=y; then 2x=1,500, so A earns 4×750 = ₹3,000.";
        }
      } else if (family === 3) {
        const diff = k === 10 ? 120 : 80;
        correct = diff * 100; text = "The difference between compound interest and simple interest for 2 years at 10% per annum is ₹" + diff + ". Find the principal.";
        distractors = [correct-2000, correct+1000, correct+3000];
        explanation = "For two years, CI − SI = P × (10/100)² = 0.01P. Therefore P = " + diff + "/0.01 = ₹" + correct + ".";
      } else if (family === 4) {
        const avg = k === 10 ? 18 : 20, first = k === 10 ? 16 : 17, last = k === 10 ? 20 : 22;
        correct = 7*first + 6*last - 12*avg;
        text = "The average of 12 numbers is " + avg + ". The average of the first 7 is " + first + " and that of the last 6 is " + last + ". Find the seventh number.";
        distractors = [correct-2, correct+2, correct+4];
        explanation = "The totals are " + (12*avg) + ", " + (7*first) + " and " + (6*last) + ". The overlapping seventh value is " + (7*first) + " + " + (6*last) + " − " + (12*avg) + " = " + correct + ".";
      } else if (family === 5) {
        if (k === 10) {
          correct = 8; text = "A can finish a job in 12 days and B in 18 days. They work together for 4 days, then A leaves. How many more days does B need?";
          distractors = [6, 9, 10]; explanation = "Together they complete 4 × (1/12 + 1/18) = 5/9. Remaining work is 4/9; B needs (4/9) ÷ (1/18) = 8 days.";
        } else {
          correct = 7.5; text = "A can finish a job in 10 days and B in 15 days. They work together for 3 days, then A leaves. How many more days does B need?";
          distractors = [6, 8, 9]; explanation = "Together they complete 3 × (1/10 + 1/15) = 1/2. Remaining work is 1/2; B needs (1/2) ÷ (1/15) = 7.5 days.";
        }
      } else if (family === 6) {
        if (k === 10) {
          correct = 72; text = "A train 180 m long crosses a 220 m platform in 20 seconds. Find its speed in km/h.";
          distractors = [54, 60, 75]; explanation = "Distance = 180 + 220 = 400 m. Speed = 400/20 = 20 m/s = 72 km/h.";
        } else {
          correct = 10; text = "Two trains of lengths 150 m and 200 m move in opposite directions at 54 km/h and 72 km/h. How many seconds do they take to cross each other?";
          distractors = [8, 12, 14]; explanation = "Combined length = 350 m. Relative speed = 15 + 20 = 35 m/s. Time = 350/35 = 10 seconds.";
        }
      } else if (family === 7) {
        if (k === 10) {
          correct = 35; text = "Find the smallest number greater than 5 that leaves remainder 5 when divided by 6, 10 and 15, and is divisible by 7.";
          distractors = [65, 95, 125]; explanation = "The number is 5 more than a multiple of lcm(6,10,15)=30. The first value 35 is divisible by 7.";
        } else {
          correct = 63; text = "Find the smallest number greater than 3 that leaves remainder 3 when divided by 4, 5 and 6, and is divisible by 7.";
          distractors = [123, 183, 243]; explanation = "The number is 3 more than a multiple of lcm(4,5,6)=60. The first value 63 is divisible by 7.";
        }
      } else if (family === 8) {
        const sum = k === 10 ? 9 : 10, product = k === 10 ? 14 : 21;
        correct = sum*sum*sum - 3*product*sum;
        text = "If α and β are the roots of x² − " + sum + "x + " + product + " = 0, find α³ + β³.";
        distractors = [correct-36, correct+18, sum*sum*sum];
        explanation = "α+β=" + sum + " and αβ=" + product + ". Thus α³+β³ = (" + sum + ")³ − 3×" + product + "×" + sum + " = " + correct + ".";
      } else {
        const a = k === 10 ? 240 : 260, b = k === 10 ? 300 : 320, c = k === 10 ? 360 : 380;
        correct = (a+b+c)/3*1.25;
        text = "A depot dispatches " + a + ", " + b + " and " + c + " parcels on three days. On day four it dispatches 25% more than the three-day average. Find day-four dispatch.";
        distractors = [correct-25, correct-50, correct+25];
        explanation = "Three-day average = (" + a + "+" + b + "+" + c + ")/3 = " + ((a+b+c)/3) + ". Increasing by 25% gives " + correct + ".";
      }
    }
    const rrbDifficulty = examId === "RRB_NTPC" ? (k >= 10 ? "hard" : (k % 3 === 0 ? "easy" : "medium")) : (family === 8 ? "easy" : "medium");
    rows.push(numericQuestion(examId, subject, topic, text, fmt(correct), distractors.map(fmt), explanation, concept,
      "Write the governing formula first, then substitute the values.", seed, rrbDifficulty));
  }
  return rows;
}
function reasoningQuestions(examId, subject, count, seedBase) {
  const rows = [];
  const words = ["CAT","DOG","SUN","MAP","PEN","BOX","RAT","HEN","CUP","JAM","BUS","KEY","FOX","NET","TOP","BAT","RED","MIX","LOG","ZIP"];
  for (let i = 0; i < count; i++) {
    const family = i % 5, k = Math.floor(i / 5), seed = seedBase + i;
    let topic, text, correct, distractors, explanation, concept;
    if (family === 0) {
      const start = 2 + k*2, step = 2 + (k%11), vals = [start,start+step,start+2*step,start+3*step];
      correct = start+4*step; topic = "Series"; text = "Find the next number: " + vals.join(", ") + ", ?";
      distractors = [correct+step, correct-step, correct+2]; explanation = "The sequence increases by a constant difference of " + step + "; the next term is " + correct + "."; concept = "Arithmetic number series";
    } else if (family === 1) {
      const start = 2 + k, vals = [start*start,(start+1)*(start+1),(start+2)*(start+2)];
      correct = (start+3)*(start+3); topic = "Series"; text = "Find the next number: " + vals.join(", ") + ", ?";
      distractors = [correct+1, (start+3)*2, correct+2*(start+3)]; explanation = "The terms are squares of consecutive integers; the next is " + (start+3) + "² = " + correct + "."; concept = "Square-number series";
    } else if (family === 2) {
      const word = words[k % words.length], shift = 1 + (k % 3);
      const code = word.split("").map(ch => String.fromCharCode(65 + (ch.charCodeAt(0)-65+shift)%26)).join("");
      correct = code; topic = "Coding-Decoding"; text = "In a code, each letter is moved " + shift + " position" + (shift===1?"":"s") + " forward in the alphabet. How is " + word + " coded?";
      const wrong1 = word.split("").map(ch => String.fromCharCode(65+(ch.charCodeAt(0)-65+shift+1)%26)).join("");
      const wrong2 = word.split("").map(ch => String.fromCharCode(65+(ch.charCodeAt(0)-65+shift+2)%26)).join("");
      const wrong3 = word.split("").reverse().join("");
      distractors = [wrong1,wrong2,wrong3]; explanation = "Move each letter forward by " + shift + " position" + (shift===1?"":"s") + ": " + word + " becomes " + code + "."; concept = "Letter coding";
    } else if (family === 3) {
      const a = 3 + (k%10), b = 4 + ((k*3)%9);
      const scale = 1 + (k%8), north = a*scale, east = b*scale;
      const gcd = (x,y) => y ? gcd(y,x%y) : x;
      const dist = Math.sqrt(north*north+east*east);
      topic = "Direction Sense"; correct = fmt(dist);
      text = "A person walks " + north + " km north and then " + east + " km east. What is the straight-line distance from the starting point (approximately, if needed)?";
      distractors = [fmt(north+east),fmt(Math.abs(north-east)),fmt(dist+scale)];
      explanation = "The movements are perpendicular, so distance = √(" + north + "² + " + east + "²) = " + fmt(dist) + " km."; concept = "Direction and distance";
    } else {
      const nounsA = ["sparrows","roses","squares","whales","mangoes","triangles","planets","oak trees","novels","copper wires","dolphins","rectangles","tulips","comets","poems","eagles","cubes","oranges","bicycles","islands","pines","whales","hexagons","sonnets","satellites","lilies","cylinders","peaches","trains","continents","falcons","orchids","pentagons","haiku poems","rockets","bamboo plants"];
      const nounsB = ["birds","flowers","polygons","mammals","fruits","shapes","celestial bodies","trees","books","conductors","mammals","quadrilaterals","flowers","celestial bodies","literary works","birds of prey","solids","fruits","vehicles","landforms","trees","mammals","polygons","poetry","artificial objects","flowers","solids","fruits","transport","animals","plants","geometric figures","literary works","vehicles","ecosystems"];
      const nounsC = ["animals","plants","geometric figures","living organisms","food items","mathematical objects","objects in space","plants","written works","materials","animals","geometric figures","plants","objects in space","written works","animals","mathematical objects","food items","machines","geographical features","plants","animals","geometric figures","literary works","objects in orbit","plants","mathematical objects","food items","transport systems","animals","plants","mathematical objects","literary forms","machines","natural systems"];
      const ix = k % nounsA.length;
      const modifiers = ["red","blue","green","small","large","young","trained","registered","local","senior","junior","certified"];
      const mod = modifiers[Math.floor(k / nounsA.length) % modifiers.length];
      const a = mod + " " + nounsA[ix], b = mod + " " + nounsB[ix], d = mod + " " + nounsC[ix];
      correct = "All " + a + " are " + d;
      topic = "Syllogism";
      text = "Statements: All " + a + " are " + b + ". All " + b + " are " + d + ". Which conclusion must follow?";
      distractors = ["All " + d + " are " + a, "No " + a + " are " + d, "Some " + a + " are not " + d];
      explanation = "If every " + a + " belongs to the group " + b + ", and every " + b + " belongs to " + d + ", then every " + a + " must belong to " + d + ".";
      concept = "Transitive class inclusion";
    }
    if (examId === "RRB_NTPC" && k % 12 >= 10) {
      if (family === 0) {
        if (k % 12 === 10) {
          correct = 56; text = "Find the missing term: 2, 6, 12, 20, 30, 42, ?";
          distractors = [54, 58, 60]; explanation = "The terms are n(n+1): 1×2, 2×3, 3×4, 4×5, 5×6, 6×7. The next is 7×8 = 56.";
        } else {
          correct = 158; text = "Find the missing term: 3, 8, 18, 38, 78, ?";
          distractors = [148, 156, 160]; explanation = "Each term is twice the previous term plus 2. Thus 78×2+2 = 158.";
        }
      } else if (family === 1) {
        if (k % 12 === 10) {
          correct = 56; text = "Find the missing term: 3, 10, 21, 36, 55, 78, ?";
          distractors = [98, 101, 109]; explanation = "The differences are 7, 11, 15, 19 and 23. The next difference is 27, so the next term is 105.";
          correct = 105;
        } else {
          correct = 112; text = "Find the missing term: 4, 12, 24, 40, 60, 84, ?";
          distractors = [104, 108, 116]; explanation = "The differences are 8, 12, 16, 20 and 24. The next difference is 28, so the next term is 112.";
        }
      } else if (family === 2) {
        const word = k % 12 === 10 ? (k < 12 ? "TRAIN" : "SIGNAL") : (k < 12 ? "PLANE" : "COACH");
        correct = word.split("").reverse().map(ch => String.fromCharCode(65 + (ch.charCodeAt(0)-65+2)%26)).join("");
        text = "A word is first written in reverse order and then each letter is moved two places forward. How is " + word + " coded?";
        distractors = [word.split("").reverse().join(""), word, word.split("").map(ch => String.fromCharCode(65+(ch.charCodeAt(0)-65+2)%26)).join("")];
        explanation = "Reverse " + word + " and then shift each letter two places forward to obtain " + correct + ".";
      } else if (family === 3) {
        if (k % 12 === 10) {
          correct = "4 km east"; text = "A person walks 6 km north, 8 km east, 6 km south and 4 km west. Where is the person from the starting point?";
          distractors = ["4 km west", "6 km east", "10 km east"]; explanation = "The north and south movements cancel. Net eastward movement is 8−4 = 4 km.";
        } else {
          correct = "5 km east"; text = "A person walks 8 km south, 12 km east, 8 km north and 7 km west. Where is the person from the starting point?";
          distractors = ["5 km west", "7 km east", "12 km south"]; explanation = "The north-south movements cancel. Net eastward movement is 12−7 = 5 km east.";
        }
      } else {
        correct = "Both conclusions I and II";
        text = "Statements: Some railway employees are graduates. All graduates are trained. No trained person is careless. Conclusions: I. Some railway employees are not careless. II. No graduate is careless. Which follows?";
        distractors = ["Only conclusion I", "Only conclusion II", "Neither conclusion I nor II"];
        explanation = "The employees who are graduates must be trained and therefore not careless. Every graduate is trained, so no graduate is careless. Both conclusions follow.";
      }
    }
    const rrbReasoningDifficulty = examId === "RRB_NTPC"
      ? (k % 12 >= 10 ? "hard" : (k % 3 === 0 ? "easy" : "medium")) : "medium";
    rows.push(numericQuestion(examId, subject, topic, text, String(correct),
      distractors.map(String), explanation, concept, "Identify the rule or relationship and test it against every term.", seed, rrbReasoningDifficulty));
  }
  return rows;
}
const SYNONYMS = [
 ["abundant","plentiful","scarce","fragile"],["accurate","precise","vague","careless"],["brief","concise","lengthy","complex"],
 ["candid","frank","deceptive","hesitant"],["diligent","hardworking","idle","reckless"],["elated","overjoyed","miserable","indifferent"],
 ["frugal","thrifty","wasteful","lavish"],["hostile","unfriendly","cordial","generous"],["impartial","unbiased","prejudiced","partial"],
 ["lucid","clear","confusing","obscure"],["mitigate","alleviate","worsen","prolong"],["novice","beginner","expert","veteran"],
 ["obsolete","outdated","current","modern"],["prudent","wise","rash","careless"],["resilient","adaptable","brittle","weak"],
 ["skeptical","doubtful","convinced","certain"],["tranquil","peaceful","agitated","noisy"],["vital","essential","trivial","optional"],
 ["reluctant","unwilling","eager","enthusiastic"],["commend","praise","criticise","condemn"],["deteriorate","worsen","improve","recover"],
 ["explicit","clear","implicit","uncertain"],["feasible","possible","impossible","unrealistic"],["genuine","authentic","fake","imitation"],
 ["hinder","obstruct","assist","encourage"],["inevitable","unavoidable","avoidable","unlikely"],["mandatory","compulsory","optional","voluntary"],
 ["peril","danger","safety","comfort"],["rapid","swift","sluggish","slow"],["substantial","considerable","minor","negligible"],
 ["versatile","adaptable","inflexible","limited"],["zeal","enthusiasm","apathy","indifference"],["arduous","difficult","easy","effortless"],
 ["benevolent","kind","cruel","hostile"],["coherent","logical","inconsistent","confused"],["dormant","inactive","active","alert"],
 ["eminent","distinguished","unknown","ordinary"],["meticulous","thorough","careless","hasty"],["plausible","believable","impossible","absurd"],
 ["scarce","rare","abundant","common"]
];
const ANTONYMS = [
 ["ancient","modern","old","historic"],["artificial","natural","synthetic","manufactured"],["expand","contract","extend","enlarge"],
 ["frequent","rare","common","regular"],["generous","stingy","kind","charitable"],["humble","arrogant","modest","respectful"],
 ["optimistic","pessimistic","hopeful","positive"],["permanent","temporary","lasting","enduring"],["rigid","flexible","stiff","strict"],
 ["transparent","opaque","clear","visible"],["victory","defeat","success","triumph"],["accept","reject","receive","admit"],
 ["complex","simple","complicated","difficult"],["deficit","surplus","shortage","lack"],["exterior","interior","outer","external"],
 ["gloomy","cheerful","sad","dark"],["lenient","strict","tolerant","mild"],["maximum","minimum","greatest","highest"],
 ["noisy","quiet","loud","clamorous"],["prosperity","adversity","wealth","success"],["scarce","plentiful","rare","limited"],
 ["superior","inferior","higher","better"],["vacant","occupied","empty","available"],["wisdom","folly","judgement","insight"],
 ["advance","retreat","progress","proceed"],["bold","timid","brave","confident"],["create","destroy","build","form"],
 ["dawn","dusk","sunrise","morning"],["exclude","include","omit","remove"],["innocent","guilty","blameless","pure"],
 ["major","minor","important","significant"],["reward","penalty","prize","benefit"],["seldom","often","rarely","infrequently"],
 ["unite","divide","join","combine"],["arrival","departure","coming","entry"],["calm","agitated","peaceful","serene"],
 ["compulsory","optional","mandatory","required"],["diligent","negligent","careful","attentive"],["inflate","deflate","expand","enlarge"],
 ["optimise","degrade","improve","enhance"]
];
function englishQuestions(examId, subject, count, seedBase, mode) {
  const rows = [];
  let i = 0;
  const add = (topic, text, correct, wrong, explanation, concept, difficulty) => {
    const q = numericQuestion(examId, subject, topic, text, correct, wrong, explanation, concept,
      mode === "csat" ? "Read the passage or condition carefully and eliminate options unsupported by the evidence." : "Check meaning and grammatical fit in the complete sentence.", seedBase + i, difficulty || "medium");
    rows.push(q); i++;
  };
  if (mode === "csat") {
    const themes = [
      ["public transport","reduce travel delays","route reliability","average journey time","connect routes with housing and employment"],
      ["groundwater management","protect drinking-water supplies","local recharge and extraction","annual rainfall alone","combine conservation with transparent monitoring"],
      ["urban trees","reduce heat exposure","species choice and maintenance","the number of trees planted","measure shade, survival and local temperatures"],
      ["digital public services","make applications more convenient","connectivity and accessibility","the number of downloads","retain assisted access and evaluate completion rates"],
      ["school assessment","improve learning decisions","the variety of skills being measured","a single examination score","combine comparable tests with classroom evidence"],
      ["renewable energy projects","reduce emissions from electricity","storage, location and grid capacity","installed capacity alone","evaluate lifecycle effects and reliable delivery"],
      ["waste separation","increase material recovery","household participation and collection systems","the quantity collected at one site","coordinate sorting, collection and processing"],
      ["coastal protection","reduce damage from storms","local ecology and changing exposure","the length of a barrier alone","combine risk assessment with ecosystem-sensitive planning"],
      ["public health campaigns","improve preventive care","trust, access and follow-up","the number of messages sent","pair communication with accessible services"],
      ["farm advisory services","support resilient crop decisions","local soil, water and weather","average yield in one season","combine local evidence with ongoing evaluation"],
      ["financial inclusion","make formal payments easier to use","fees, trust and digital access","the number of accounts opened","track active use and barriers faced by customers"],
      ["road safety measures","reduce serious collisions","driver behaviour and road design","the number of signs installed","use collision data and improve high-risk locations"],
      ["air-quality plans","reduce harmful exposure","weather, transport and industrial sources","one day's pollution reading","monitor multiple sources over time and adapt interventions"],
      ["library programmes","improve access to learning resources","opening hours, relevance and community needs","the number of books purchased","evaluate use and consult the people served"],
      ["flood management","reduce disruption during heavy rainfall","drainage, land use and maintenance","the capacity of one drain","coordinate infrastructure with land-use planning"],
      ["small-business support","improve business resilience","credit terms, skills and market access","the number of loans announced","assess outcomes and tailor support to local needs"],
      ["biodiversity restoration","recover ecological functions","native species and habitat connectivity","the number of saplings planted","monitor survival, diversity and ecosystem condition"],
      ["open-data initiatives","support accountable public decisions","data quality, privacy and accessibility","the volume of data released","publish useful information with safeguards and context"],
      ["nutrition programmes","improve long-term health","availability, affordability and household practices","food distribution totals alone","combine access with follow-up on nutritional outcomes"],
      ["water-quality monitoring","identify risks to communities","sampling frequency and representative locations","one sample from one location","use consistent methods and communicate uncertainty"]
    ];
    const conditions = [
      "the needs of the people who use the service",
      "the quality of implementation across locations",
      "maintenance and long-term operating capacity"
    ];
    const evidence = [
      "a single headline indicator",
      "short-term results from one location",
      "the number of activities completed"
    ];
    const actions = [
      "compare outcomes across locations and review them over time",
      "consult affected communities and disclose the assumptions used",
      "combine outcome measures with evidence about access and quality"
    ];
    const unsupported = "A favourable result on one measure guarantees success in every setting.";
    for (let p = 0; rows.length < count; p++) {
      const theme = themes[p % themes.length];
      const variant = Math.floor(p / themes.length);
      const condition = conditions[variant % conditions.length];
      const evidenceItem = evidence[(variant + p) % evidence.length];
      const action = actions[(variant + Math.floor(p / 3)) % actions.length];
      const passage = "An initiative concerning " + theme[0] + " may help to " + theme[1] + ". Its actual effect depends on " + theme[2] + " and " + condition + ". If evaluation counts only " + evidenceItem + ", it may overlook " + theme[3] + ". A stronger approach is to " + action + ", while adapting the intervention when new evidence reveals a problem.";
      const qs = [
        {topic:"Comprehension",q:"Which option best expresses the central idea of the passage?",a:"The initiative should be evaluated in context and adjusted using evidence.",w:["The initiative should be rejected in every location.","A single activity count is sufficient to prove long-term success.","The initiative will succeed regardless of implementation."],e:"The passage links outcomes to context, evaluation and revision."},
        {topic:"Comprehension",q:"Which inference is best supported by the passage?",a:"Outcomes depend on implementation and should be reviewed using relevant evidence.",w:["The same intervention must work equally well everywhere.","Evaluation should ignore the needs of the people affected.","New evidence should never change an existing plan."],e:"The passage states that conditions differ and that interventions should adapt to evidence."},
        {topic:"Comprehension",q:"Which claim is NOT supported by the passage?",a:unsupported,w:["Implementation conditions can affect results.","A narrow indicator can overlook important outcomes.","Decisions may need to change when evidence changes."],e:"The passage explicitly warns that a single indicator cannot guarantee success."}
      ];
      for (const qt of qs) {
        if (rows.length >= count) break;
        add(qt.topic, passage + "\n\n" + qt.q, qt.a, qt.w, qt.e, "Reading comprehension", "medium");
      }
    }
    return rows;
  }
  for (const [word, answer, d1, d2] of SYNONYMS) {
    if (rows.length >= count) break;
    add("Vocabulary", "Choose the word nearest in meaning to '" + word + "'.", answer, [d1,d2, SYNONYMS[(i+7)%SYNONYMS.length][1]], "The closest synonym of " + word + " is " + answer + ".", "Synonyms");
  }
  for (const [word, answer, d1, d2] of ANTONYMS) {
    if (rows.length >= count) break;
    add("Vocabulary", "Choose the word opposite in meaning to '" + word + "'.", answer, [d1,d2, ANTONYMS[(i+9)%ANTONYMS.length][1]], "The antonym of " + word + " is " + answer + ".", "Antonyms");
  }
  const grammar = [
    ["Neither of the proposals ___ acceptable.", "is", ["are","were","have"], "Neither is treated as singular in this construction.","Subject–verb agreement"],
    ["Each of the candidates ___ required to carry an identity card.", "is", ["are","were","have"], "The singular subject 'each' takes 'is'.","Subject–verb agreement"],
    ["By the time we arrived, the meeting ___.", "had begun", ["has begin","begins","will begin"], "The earlier past event takes the past perfect.","Verb tense"],
    ["She has been working here ___ 2022.", "since", ["for","from","by"], "Use 'since' with a starting point in time.","Prepositions"],
    ["The committee ___ submitted its report.", "has", ["have","are","were"], "A committee acting as one unit commonly takes a singular verb in this sentence.","Subject–verb agreement"],
    ["He is good ___ solving analytical problems.", "at", ["in","on","for"], "The conventional phrase is 'good at'.","Prepositions"],
    ["No sooner had the train left ___ it began to rain.", "than", ["when","then","while"], "'No sooner' is paired with 'than'.","Conjunctions"],
    ["If I ___ enough time, I would learn another language.", "had", ["have","will have","am having"], "The second conditional uses a past form in the if-clause.","Conditionals"],
    ["The information ___ useful to the committee.", "is", ["are","were","have"], "'Information' is an uncountable singular noun.","Subject–verb agreement"],
    ["The book, along with the notes, ___ on the desk.", "is", ["are","were","have"], "The main subject is singular 'book'; the phrase 'along with the notes' does not change it.","Subject–verb agreement"],
    ["She prefers reading ___ watching television.", "to", ["than","over than","from"], "'Prefer' is commonly followed by 'to' when comparing activities.","Prepositions"],
    ["The manager asked us ___ the form before noon.", "to submit", ["submit","submitting","submitted"], "The pattern is ask someone to do something.","Infinitives"],
    ["Despite ___ tired, he completed the assignment.", "being", ["be","was","been"], "A preposition such as 'despite' is followed by a noun or gerund.","Gerunds"],
    ["The results were different ___ our expectations.", "from", ["than","to","with"], "'Different from' is the standard construction in this context.","Prepositions"],
    ["One of my friends ___ in Delhi.", "lives", ["live","living","have lived"], "The subject is 'one', which is singular.","Subject–verb agreement"],
    ["The documents must ___ before they are filed.", "be checked", ["checked","checking","have checking"], "A modal passive uses modal + be + past participle.","Passive voice"],
    ["Hardly had she reached the station ___ the train arrived.", "when", ["than","then","that"], "'Hardly' is commonly paired with 'when'.","Conjunctions"],
    ["He apologised ___ being late.", "for", ["on","at","with"], "The phrase is 'apologise for'.","Prepositions"],
    ["The teacher made the students ___ the passage again.", "read", ["to read","reading","readed"], "'Make' takes an object plus the base verb in this active construction.","Causative verbs"],
    ["If he had prepared well, he ___ the examination.", "would have passed", ["will pass","would pass","passed"], "A third conditional uses would have + past participle in the result clause.","Conditionals"],
    ["The news ___ encouraging.", "is", ["are","were","have"], "'News' is grammatically singular.","Subject–verb agreement"],
    ["She has less time ___ I do.", "than", ["then","from","as"], "Comparative 'less' is followed by 'than'.","Comparisons"],
    ["The officer insisted ___ seeing the original document.", "on", ["for","at","to"], "The verb 'insist' takes 'on' before a gerund.","Prepositions"],
    ["The child is afraid ___ the dark.", "of", ["from","with","by"], "The usual construction is 'afraid of'.","Prepositions"],
    ["Please ensure that every page ___ numbered.", "is", ["are","have","were"], "'Every page' is singular.","Subject–verb agreement"],
    ["The proposal was rejected because it lacked ___ evidence.", "sufficient", ["many","few","several"], "'Evidence' is uncountable and 'sufficient' fits the meaning.","Determiners"],
    ["He speaks as though he ___ the answer.", "knew", ["knows always","has know","will knew"], "An unreal comparison commonly uses a past form after 'as though'.","Verb forms"],
    ["The principal, not the teachers, ___ responsible for the announcement.", "is", ["are","were","have"], "The subject 'principal' is singular; the intervening phrase does not change it.","Subject–verb agreement"],
    ["The medicine should be taken ___ the doctor's instructions.", "according to", ["according with","accordance to","according by"], "'According to' introduces the source of instructions.","Prepositions"],
    ["She succeeded ___ careful planning and consistent effort.", "through", ["although","unless","despite of"], "'Through' expresses the means by which she succeeded.","Prepositions"],
  ];
  grammar.push(
    ["Neither the manager nor the assistants ___ available.", "are", ["is","was","has"], "The verb agrees with the nearer plural subject 'assistants'.", "Subject–verb agreement"],
    ["The train arrived ___ time despite the rain.", "on", ["in","at","by"], "'On time' means punctual.", "Prepositions"],
    ["She asked me where I ___ the previous evening.", "had been", ["have been","am","will be"], "The earlier reporting context takes a past-perfect form.", "Reported speech"],
    ["The project was completed ___ the deadline.", "before", ["until","since","during"], "'Before' indicates completion earlier than a time limit.", "Prepositions"],
    ["The new policy will come ___ effect next month.", "into", ["in","on","at"], "The expression is 'come into effect'.", "Phrasal expressions"],
    ["The data ___ collected from five different districts.", "were", ["was","is","has"], "In formal usage, data is often treated as plural.", "Subject–verb agreement"],
    ["She is one of the students who ___ volunteered.", "have", ["has","is","was"], "The relative clause refers to plural 'students'.", "Subject–verb agreement"],
    ["Please refrain ___ making unnecessary noise.", "from", ["to","at","for"], "'Refrain from' is followed by a gerund.", "Prepositions"],
    ["The more carefully you plan, ___ the result tends to be.", "the better", ["better","best","the best"], "The correlative comparative uses 'the + comparative' in both clauses.", "Comparisons"],
    ["The officer ordered that the gate ___ closed.", "be", ["is","was","being"], "The mandative subjunctive uses the base form after 'ordered that'.", "Subjunctive mood"],
    ["I would rather walk ___ wait for an uncertain bus.", "than", ["to","from","instead"], "'Would rather ... than ...' expresses a preference.", "Comparisons"],
    ["The equipment, including the cables, ___ been inspected.", "has", ["have","are","were"], "The singular head noun 'equipment' takes a singular verb.", "Subject–verb agreement"],
    ["He succeeded not because he was lucky, ___ because he prepared.", "but", ["and","or","so"], "The structure is 'not because ... but because ...'.", "Conjunctions"],
    ["Each applicant should bring ___ own documents.", "their", ["his only","our","them"], "Singular 'they/their' is widely accepted for an unspecified person.", "Pronouns"],
    ["The teacher explained the concept ___ the class.", "to", ["for","at","with"], "'Explain something to someone' is the standard pattern.", "Prepositions"],
    ["The meeting was postponed ___ further notice.", "until", ["by","since","during"], "'Until further notice' is the conventional expression.", "Prepositions"],
    ["The report is based ___ interviews with local residents.", "on", ["in","at","from"], "'Based on' introduces the evidence or foundation.", "Prepositions"],
    ["The city has fewer parks ___ it had a decade ago.", "than", ["then","as","from"], "'Fewer' is comparative and takes 'than'.", "Comparisons"],
    ["The team worked ___ to finish before the deadline.", "efficiently", ["efficient","efficiency","more efficient"], "An adverb modifies the verb 'worked'.", "Parts of speech"],
    ["No candidate is allowed to enter ___ a valid admit card.", "without", ["unless","beside","within"], "'Without' expresses absence of a required item.", "Prepositions"],
    ["The manager asked whether the files ___ been uploaded.", "had", ["have","has","were"], "The past reporting context calls for past perfect.", "Reported speech"],
    ["She has lived in the city ___ five years.", "for", ["since","from","by"], "'For' is used with a duration.", "Prepositions"],
    ["The results were announced after the committee ___ its review.", "had completed", ["has complete","completes","will complete"], "The earlier past action takes the past perfect.", "Verb tense"],
    ["The manager is responsible ___ ensuring compliance.", "for", ["to","of","at"], "'Responsible for' is the correct collocation.", "Prepositions"],
    ["The files are arranged ___ alphabetical order.", "in", ["on","at","by"], "The conventional phrase is 'in alphabetical order'.", "Prepositions"],
    ["He denied ___ the confidential document.", "having seen", ["to see","see","saw"], "'Deny' can be followed by a gerund; the perfect gerund marks an earlier action.", "Gerunds"],
    ["The policy applies to employees ___ work remotely.", "who", ["which","whose","whom"], "'Who' refers to people as the subject of the relative clause.", "Relative pronouns"],
    ["She is capable ___ solving the problem independently.", "of", ["for","to","with"], "'Capable of' is the correct construction.", "Prepositions"],
    ["The instructions were so complicated ___ few participants understood them.", "that", ["than","as","which"], "'So ... that' expresses a result.", "Conjunctions"],
    ["The team has made significant ___ in reducing errors.", "progress", ["progresses","progressive","progressed"], "'Progress' is uncountable in this sense.", "Nouns"],
    ["Scarcely had the announcement been made ___ questions began.", "when", ["than","then","while"], "'Scarcely' is commonly paired with 'when'.", "Conjunctions"],
    ["The evidence is insufficient ___ support that conclusion.", "to", ["for","at","with"], "The construction is 'insufficient to do something'.", "Infinitives"],
    ["A number of applicants ___ requested clarification.", "have", ["has","is","was"], "'A number of' takes a plural verb.", "Subject–verb agreement"],
    ["The number of applicants ___ increased this year.", "has", ["have","are","were"], "'The number' is singular.", "Subject–verb agreement"],
    ["The new rule is applicable ___ all registered candidates.", "to", ["for","with","at"], "'Applicable to' is the standard collocation.", "Prepositions"],
    ["The analyst cautioned against drawing conclusions ___ limited data.", "from", ["by","at","on"], "'Draw conclusions from data' is the usual construction.", "Prepositions"],
    ["The organisation aims to provide services ___ an affordable cost.", "at", ["on","in","for"], "The phrase is 'at an affordable cost'.", "Prepositions"],
    ["The proposal is worth ___ carefully.", "considering", ["to consider","consider","considered"], "'Worth' is followed by a gerund.", "Gerunds"],
    ["The results are consistent ___ the earlier findings.", "with", ["to","for","at"], "'Consistent with' is the correct collocation.", "Prepositions"],
    ["He was accused ___ violating the safety rules.", "of", ["for","with","to"], "'Accused of' is the standard phrase.", "Prepositions"]
  );
  for (const item of grammar) {
    if (rows.length >= count) break;
    add("Grammar", item[0], item[1], item[2], item[3], item[4]);
  }
  while (rows.length < count) {
    const idx = rows.length % grammar.length, item = grammar[idx];
    add("Grammar", item[0] + " [Practice set " + (Math.floor(rows.length/grammar.length)+2) + "]", item[1], item[2], item[3], item[4]);
  }
  return rows;
}
// Carefully authored, reviewed exam-style items. These remain ADMIN_PRACTICE;
 // they are not copied or represented as official previous-year questions.
const REVIEWED_EXAM_ITEMS = [
  ['UPSC_CSE','Polity','Constitution','hard','With reference to a Money Bill in India, consider the following statements: (1) The Speaker of the Lok Sabha certifies whether a Bill is a Money Bill. (2) The Rajya Sabha can amend a Money Bill and require the Lok Sabha to accept those amendments. (3) The President may return a Money Bill to Parliament for reconsideration. Which statements are correct?','1 only',['1 and 2 only','1 and 3 only','1, 2 and 3'],'The Speaker certifies a Money Bill. The Rajya Sabha can only recommend changes, and the President cannot return a Money Bill for reconsideration.','Constitutional procedure','Check the distinct powers of the Speaker, Rajya Sabha and President.',31001],
  ['UPSC_CSE','Geography','Indian Geography','hard','A river forms an estuary rather than a large delta most directly when:','strong tidal action and coastal currents remove much of the deposited sediment',['the river carries no sediment at all','the river flows only through hard crystalline rocks','the river has no tributaries'],'Strong tides and currents can disperse sediment before it accumulates into a delta.','River landforms','Distinguish sediment supply from the processes that redistribute sediment.',31002],
  ['UPSC_CSE','Economics','Indian Economy','hard','If the RBI raises the policy repo rate and other factors remain broadly unchanged, which immediate transmission is most likely?','short-term borrowing costs tend to rise, moderating credit demand',['all bank deposit rates must fall immediately','the rupee supply automatically doubles','government tax revenue necessarily rises by the same percentage'],'A higher policy rate tends to increase funding costs and lending rates, though transmission varies and is not instantaneous or one-for-one.','Monetary transmission','Look for a likely transmission channel, not an unconditional outcome.',31003],
  ['UPSC_CSE','Environment','Ecology','hard','Which situation best illustrates biomagnification?','A persistent pollutant reaches higher concentrations in organisms at successively higher trophic levels',['a biodegradable leaf breaks down in soil','a nutrient is diluted as water flows downstream','a population grows after a temporary increase in food'],'Biomagnification is an increase in concentration across trophic levels for certain persistent substances.','Ecology and pollution','Separate biomagnification from bioaccumulation within one organism.',31004],
  ['UPSC_CSE','History','Modern India','medium','The main political significance of the 1931 Gandhi–Irwin Pact was that it:','led to Congress participation in the Second Round Table Conference',['immediately granted complete independence to India','abolished separate electorates permanently','transferred provincial governments to elected Indian ministries'],'The pact enabled Congress to participate in the Second Round Table Conference; it did not grant independence.','National movement','Identify the concrete political consequence rather than a broader movement goal.',31005],
  ['UPSC_CSE','General Awareness','Static GK','hard','Which statement best distinguishes a constitutional body from a statutory body in India?','A constitutional body derives its existence or mandate from the Constitution, while a statutory body is created by legislation',['a constitutional body is always elected directly by citizens','a statutory body can never exercise regulatory powers','every constitutional body is part of the judiciary'],'The distinction concerns the legal source of establishment, not election or function.','Indian institutions','Focus on the legal source of the institution.',31006],
  ['UPSC_CSAT','Quantitative Aptitude','Percentage','hard','A town’s population rises by 20% in one year and falls by 10% the next year. Relative to the original population, the final population is:','8% higher',['10% higher','2% higher','2% lower'],'Using an index of 100, the final value is 100 × 1.20 × 0.90 = 108, an 8% increase.','Successive percentage change','Apply each percentage to the value after the previous change.',32001],
  ['UPSC_CSAT','Quantitative Aptitude','Ratio & Proportion','medium','A sum is divided between A and B in the ratio 3:5. If B receives ₹480 more than A, the total sum is:','₹1,920',['₹1,440','₹2,400','₹3,840'],'The difference is 2 parts, so one part is ₹240. The total is 8 parts = ₹1,920.','Ratio and proportion','Use the difference between ratio parts before finding the total.',32002],
  ['UPSC_CSAT','Reasoning','Syllogism','hard','Statements: All district officers are public servants. Some public servants are engineers. Conclusions: (I) Some district officers are engineers. (II) All district officers are public servants. Which conclusion follows?','Only conclusion II',['Only conclusion I','Both conclusions I and II','Neither conclusion I nor II'],'Conclusion II repeats the first statement. The engineers who are public servants need not be district officers, so I does not follow.','Logical deduction','Do not assume two groups overlap merely because both belong to a larger group.',32003],
  ['UPSC_CSAT','English','Comprehension','medium','Passage: A policy may achieve its stated output while failing to improve public welfare if access is unequal or benefits do not reach the intended group. Evaluation should therefore compare both delivery and outcomes. Which inference is best supported?','Counting delivered services alone may be insufficient to judge a policy’s impact',['Every policy with measurable outputs improves welfare','Unequal access proves that no service was delivered','Outcome evaluation makes delivery data irrelevant'],'The passage distinguishes outputs from welfare outcomes and asks evaluators to consider access and beneficiaries.','Reading comprehension','Choose the inference that preserves the passage’s qualification.',32004],
  ['SSC_CGL','Quantitative Aptitude','Profit & Loss','medium','An article is marked 25% above cost price and sold after a discount of 10% on the marked price. The seller’s profit percentage is:','12.5%',['10%','15%','17.5%'],'Let cost be 100. Marked price = 125; selling price = 112.5, so profit = 12.5%.','Successive percentage calculations','Use cost price as 100 to track the markup and discount.',33001],
  ['SSC_CGL','Quantitative Aptitude','Time & Work','hard','A can finish a job in 12 days and B in 18 days. They work together for 4 days, after which A leaves. How many additional days does B need to finish the remaining work?','8 days',['6 days','9 days','10 days'],'Their combined rate is 1/12 + 1/18 = 5/36. In four days they finish 5/9, leaving 4/9. B needs (4/9) ÷ (1/18) = 8 days.','Work rates','Subtract completed work from one whole job, then use B’s individual rate.',33002],
  ['SSC_CGL','Reasoning','Coding-Decoding','medium','In a code, each letter is replaced by the letter three places after it in the alphabet, with Z followed by C. How is BANK coded?','EDQN',['EDQM','EDMP','EDPJ'],'B→E, A→D, N→Q and K→N, giving EDQN.','Letter coding','Apply the same forward shift independently to each letter.',33003],
  ['SSC_CGL','Reasoning','Seating Arrangement','hard','Five people P, Q, R, S and T sit in a row facing north. Q is immediately to the right of P. R is at the left end. S sits immediately to the left of T. P is not at either end. Which arrangement is possible from left to right?','R, P, Q, S, T',['R, S, T, P, Q','P, Q, R, S, T','S, T, R, P, Q'],'R must be first; P cannot be at either end and Q must immediately follow P. R, P, Q, S, T satisfies all conditions, including S immediately before T.','Linear seating','Check every condition against the complete arrangement.',33004],
  ['SSC_CGL','English','Error Spotting','medium','Identify the part containing an error: “Each of the applicants / have submitted / the required certificate / before the deadline.”','have submitted',['Each of the applicants','the required certificate','before the deadline'],'The head word “Each” is singular, so the verb phrase should be “has submitted”.','Subject–verb agreement','Find the grammatical head of the subject before selecting the verb.',33005],
  ['SSC_CGL','General Awareness','Static GK','medium','The Comptroller and Auditor General of India is appointed by the:','President of India',['Prime Minister','Chief Justice of India','Speaker of the Lok Sabha'],'Article 148 provides for appointment of the CAG by the President.','Indian polity','Recall the constitutional appointing authority, not the reporting relationship.',33006],
  ['RBI_B','General Awareness','Static GK','hard','Which of the following is the clearest example of a liquidity risk for a bank?','The bank cannot meet expected cash outflows when due without unacceptable losses',['the bank’s annual profit is higher than forecast','a borrower repays a loan earlier than scheduled','the bank’s branch network expands faster than planned'],'Liquidity risk concerns meeting payment obligations when due; profitability and expansion alone do not define it.','Bank risk management','Distinguish liquidity risk from credit and profitability risk.',34001],
  ['RBI_B','General Awareness','Static GK','hard','When a central bank conducts an open-market sale of government securities, the immediate intended effect, all else equal, is to:','absorb liquidity from the banking system',['inject reserve money into banks','reduce the face value of every government security','guarantee an increase in bank credit'],'A sale receives funds from buyers and tends to absorb liquidity from the banking system.','Monetary operations','Track the direction of the cash payment in the transaction.',34002],
  ['RBI_B','General Awareness','Static GK','medium','A rise in the policy repo rate is generally intended to make short-term central-bank borrowing for eligible counterparties:','more expensive',['automatically interest-free','cheaper in nominal terms','unrelated to the policy rate'],'The repo rate is a policy rate that influences the cost of short-term funds; actual transmission depends on conditions.','RBI monetary policy','Separate the intended rate signal from the eventual effect on inflation or output.',34003],
  ['RBI_B','Quantitative Aptitude','Data Interpretation','hard','A bank’s deposits rise from ₹800 crore to ₹920 crore. Over the same period, advances rise from ₹600 crore to ₹690 crore. The advances-to-deposits ratio is:','75% in both periods',['75% initially and 80% later','80% initially and 75% later','the ratio cannot be compared'],'600/800 = 75%; 690/920 = 75%. The ratio is unchanged.','Banking data interpretation','Compute each ratio separately before comparing them.',34004],
  ['RBI_B','Reasoning','Puzzles','hard','Three officers A, B and C each handle exactly one of Risk, Audit and Treasury. A does not handle Risk. B handles Audit. C does not handle Treasury. Which assignment is consistent?','A–Treasury, B–Audit, C–Risk',['A–Risk, B–Audit, C–Treasury','A–Audit, B–Risk, C–Treasury','A–Treasury, B–Risk, C–Audit'],'B is Audit. A cannot be Risk, so A is Treasury or Audit; Audit is taken, hence A is Treasury and C is Risk, satisfying C not Treasury.','Constraint-based assignment','Apply fixed assignments first, then eliminate impossible options.',34005],
  // UPSC CSE Prelims coverage expansion. These are reviewed original practice items,
  // not official PYQs; only source-verified papers/answer keys may receive VERIFIED_PYQ.
  ['UPSC_CSE','History','Ancient India','medium','With reference to Ashoka’s Dhamma, which of the following best describes its emphasis?','Ethical conduct, respect and social responsibility',['A compulsory uniform ritual system','Expansion of the Mauryan army','A detailed code of commercial taxation'],'Ashoka’s Dhamma promoted ethical behaviour, respect for different groups, compassion and welfare; it was not a uniform ritual code.','Mauryan administration and inscriptions','Separate the ethical policy of Dhamma from a narrow religious or military programme.',31007],
  ['UPSC_CSE','History','Ancient India','medium','Which feature is most closely associated with the early Buddhist Sangha?','A monastic community of monks and nuns',['A hereditary council of merchants','A military guild of the Mauryan state','A land-revenue office'],'The Sangha was the monastic community that preserved and practised the Buddha’s teachings.','Buddhism and its institutions','Link Sangha with the organised monastic community.',31008],
  ['UPSC_CSE','History','Medieval India','medium','The teachings of the Bhakti saints generally emphasised:','Personal devotion and a direct relationship with the divine',['Exclusive dependence on royal rituals','Rejection of all vernacular languages','A single centralised priestly administration'],'Many Bhakti traditions stressed personal devotion and used regional languages, though practices and ideas varied widely.','Bhakti traditions','Avoid treating diverse Bhakti traditions as one uniform movement.',31009],
  ['UPSC_CSE','History','Modern India','medium','The Indian National Congress held its first session in 1885 at:','Bombay',['Calcutta','Madras','Allahabad'],'The first session of the Indian National Congress was held in Bombay in December 1885, with W. C. Bonnerjee as president.','Early nationalism','Remember the first session’s year, place and president together.',31010],
  ['UPSC_CSE','Geography','Indian Geography','medium','The retreating southwest monsoon is particularly associated with rainfall over which region?','Tamil Nadu and the southeastern coast',['Western Rajasthan only','The upper Indus valley only','The Kutch region only'],'During the northeast/retreating monsoon season, Tamil Nadu receives a substantial share of its annual rainfall.','Indian monsoon system','Distinguish southwest monsoon rainfall from the retreating monsoon on the southeast coast.',31011],
  ['UPSC_CSE','Geography','Indian Geography','medium','Which one of the following rivers drains into the Arabian Sea?','Tapi',['Mahanadi','Godavari','Krishna'],'The Tapi flows westward and drains into the Gulf of Khambhat in the Arabian Sea.','Indian drainage','Classify major peninsular rivers by their direction and outlet.',31012],
  ['UPSC_CSE','Polity','Parliament','hard','A joint sitting of Parliament under Article 108 is not available for which category of Bill?','Constitution Amendment Bill',['Ordinary Bill','A Bill other than a Money Bill that meets the deadlock conditions','A non-financial ordinary Bill'],'Article 108 provides for joint sittings in specified deadlocks over ordinary legislation, but not for Constitution Amendment Bills or Money Bills.','Parliamentary procedure','Remember the two key exclusions from joint sittings.',31013],
  ['UPSC_CSE','Polity','Judiciary','medium','Under Article 32, the Supreme Court may issue writs primarily for the enforcement of:','Fundamental Rights',['Directive Principles alone','Every statutory right in every circumstance','Only rights created by state legislation'],'Article 32 guarantees access to the Supreme Court for enforcement of Fundamental Rights; High Courts have wider writ jurisdiction under Article 226.','Writ jurisdiction','Compare the scope of Articles 32 and 226.',31014],
  ['UPSC_CSE','Economics','Indian Economy','medium','If nominal GDP rises while real GDP remains unchanged, the most direct explanation is:','An increase in the overall price level',['A rise in the volume of real output','A fall in the GDP deflator','A necessary increase in employment'],'Nominal GDP reflects both prices and quantities. If real GDP is unchanged while nominal GDP rises, the price component has increased.','National income accounting','Separate price changes from changes in real production.',31015],
  ['UPSC_CSE','Economics','Indian Economy','medium','Fiscal deficit broadly indicates the government’s:','Borrowing requirement for the year',['Total tax revenue alone','Revenue expenditure alone','Foreign trade balance'],'Fiscal deficit is total expenditure minus receipts excluding borrowings and broadly reflects the government’s borrowing requirement.','Government budgeting','Do not confuse fiscal deficit with revenue deficit.',31016],
  ['UPSC_CSE','Environment','Ecology','medium','The Convention on Biological Diversity (CBD) has which set of core objectives?','Conservation, sustainable use and fair and equitable sharing of benefits from genetic resources',['Only control of international trade in endangered species','Only reduction of ozone-depleting substances','Only regulation of hazardous waste shipments'],'The CBD’s three objectives are conservation of biodiversity, sustainable use of its components, and fair and equitable benefit-sharing.','Biodiversity conventions','Distinguish CBD from CITES, Montreal Protocol and Basel Convention.',31017],
  ['UPSC_CSE','General Awareness','Static GK','medium','The Finance Commission of India is constituted under which Article of the Constitution?','Article 280',['Article 148','Article 324','Article 356'],'Article 280 provides for the President to constitute a Finance Commission at the prescribed interval.','Constitutional bodies','Pair the Finance Commission with Article 280.',31018],
  // CSAT Paper II practice: numeracy, data interpretation, reasoning and comprehension.
  ['UPSC_CSAT','Quantitative Aptitude','Percentage','medium','A value increases by 25% and is then reduced by 20%. What is the net percentage change from the original value?','No net change',['5% increase','5% decrease','10% increase'],'Take the original value as 100. After a 25% increase it is 125; reducing 125 by 20% gives 100. The net change is zero.','Successive percentages','Apply the second percentage to the changed value, not the original.',32005],
  ['UPSC_CSAT','Quantitative Aptitude','Time & Work','medium','A person completes one-third of a task in 4 days. At the same constant rate, how many days are required to complete the whole task?','12 days',['8 days','10 days','16 days'],'If one-third takes 4 days, the whole task takes 3 × 4 = 12 days at the same rate.','Work and rates','Scale the time in proportion to the fraction of work completed.',32006],
  ['UPSC_CSAT','Quantitative Aptitude','Data Interpretation','medium','A library recorded 120 visitors on Monday and 150 on Tuesday. By what percentage did visitors increase from Monday to Tuesday?','25%',['20%','30%','35%'],'Increase = 150 − 120 = 30. Percentage increase = (30 ÷ 120) × 100 = 25%.','Percentage change from data','Use the initial value as the denominator.',32007],
  ['UPSC_CSAT','Quantitative Aptitude','Averages','medium','The average of five numbers is 18. If four of the numbers add up to 68, what is the fifth number?','22',['18','20','24'],'The total of five numbers is 5 × 18 = 90. The fifth number is 90 − 68 = 22.','Average and total','Convert the average into the total before subtracting known values.',32008],
  ['UPSC_CSAT','Reasoning','Syllogism','medium','Statements: All rivers are water bodies. Some water bodies are lakes. Which conclusion necessarily follows?','All rivers are water bodies',['Some rivers are lakes','All lakes are rivers','No river is a lake'],'The first conclusion restates the universal statement. The second and third conclusions assume relationships not established by the statements.','Logical deduction','Do not infer overlap between two groups merely because both relate to a larger group.',32009],
  ['UPSC_CSAT','Reasoning','Puzzles','medium','Four people P, Q, R and S sit in a row. P is to the left of Q. R is to the right of Q. S is to the left of P. Which is the correct order?','S, P, Q, R',['P, S, Q, R','S, Q, P, R','R, Q, P, S'],'The conditions require S before P, P before Q, and Q before R. Therefore the order is S, P, Q, R.','Ordering and arrangements','Translate each condition into a left-to-right relation.',32010],
  ['UPSC_CSAT','English','Comprehension','medium','Passage: A city may expand public transport capacity, yet congestion may persist if routes do not connect residential areas with workplaces. Which inference is best supported?','Capacity expansion alone may not solve congestion unless the network serves travel needs',['Any increase in public transport capacity always reduces congestion','Residential areas should never be connected to workplaces','Congestion is unrelated to route design'],'The passage links effectiveness to route connectivity and travel patterns, not capacity alone.','Reading comprehension','Choose the inference that preserves the passage’s condition and avoids absolute claims.',32011],
  ['UPSC_CSAT','English','Comprehension','medium','Passage: Reliable public data helps citizens assess policy outcomes. However, data must be timely, comparable and accompanied by clear definitions. Which factor is identified as necessary for meaningful comparison?','Clear definitions and comparable measures',['Publishing the largest possible number of tables','Using different definitions in each reporting period','Withholding the date of collection'],'The passage explicitly identifies comparability and clear definitions, along with timeliness, as conditions for useful data.','Reading comprehension','Select only what the passage directly supports.',32012],
  ['RBI_B','English','Comprehension','medium','Passage: A bank’s rapid growth in digital transactions may improve convenience, but transaction volume alone does not show whether customers can resolve failed payments or access help. Which metric would best complement transaction volume?','The proportion of failed transactions resolved within a stated service time',['the number of promotional messages sent','the total number of app downloads only','the number of branches opened in a different region'],'Resolution within a defined time measures service quality and customer outcomes, which transaction volume alone cannot show.','Reading comprehension','Choose a measurable outcome that addresses the passage’s stated gap.',34006],
  ['SSC_CHSL','Quantitative Aptitude','Profit & Loss','medium','A shopkeeper marks an item at ₹800 and gives a discount of 15%. If the cost price is ₹600, the profit percentage is:','13\u2153%',['10%','12%','15%'],'Selling price = ₹800 × 0.85 = ₹680. Profit = ₹80; profit percentage = 80/600 × 100 = 13⅓%.','Profit and loss','Find the selling price after discount before comparing it with cost price.',35001],
  ['SSC_CHSL','Reasoning','Series','medium','Find the next number in the series: 4, 9, 19, 39, 79, ?','159',['149','158','169'],'Each term is obtained by multiplying the previous term by 2 and adding 1. Thus 79 × 2 + 1 = 159.','Number series','Check how each term changes to the next.',35002],
  ['SSC_CHSL','English','Error Spotting','medium','Choose the part containing an error: “Neither of the two candidates / were willing / to withdraw / from the competition.”','were willing',['Neither of the two candidates','to withdraw','from the competition'],'Neither is singular in this construction, so the verb should be “was willing”.','Subject–verb agreement','Identify the grammatical number of the subject headed by “Neither”.',35003],
  ['SSC_CHSL','General Awareness','Indian Polity','medium','Which Article of the Indian Constitution provides for the abolition of untouchability?','Article 17',['Article 14','Article 19','Article 21'],'Article 17 abolishes untouchability and forbids its practice in any form.','Fundamental rights','Recall the specific constitutional provision dealing with untouchability.',35004],
  ['SSC_CHSL','Quantitative Aptitude','Time Speed Distance','medium','A train 150 metres long crosses a pole in 10 seconds. Its speed is:','54 km/h',['45 km/h','60 km/h','72 km/h'],'Speed = 150/10 = 15 m/s. Converting to km/h: 15 × 18/5 = 54 km/h.','Speed conversion','A pole crossing uses the train’s own length as the distance.',35005],
  ['SSC_CHSL','Reasoning','Direction Sense','easy','A person walks 5 km north, turns right and walks 3 km, then turns right and walks 5 km. Where is the person relative to the starting point?','3 km east',['3 km west','5 km north','5 km south'],'The north and south movements cancel; the remaining displacement is 3 km east.','Direction sense','Track the net horizontal and vertical displacement separately.',35006],
  ['SSC_CHSL','English','Vocabulary','medium','Choose the word closest in meaning to “abundant”.','Plentiful',['Scarce','Fragile','Brief'],'Abundant means available in large quantities; plentiful is the closest synonym.','Vocabulary','Choose the option that preserves the meaning of having a large amount.',35007],
  ['SSC_CHSL','General Awareness','Science','medium','Which vitamin is essential for normal blood clotting?','Vitamin K',['Vitamin A','Vitamin C','Vitamin D'],'Vitamin K is required for the synthesis of several proteins involved in blood coagulation.','General science','Connect the vitamin with the physiological process of coagulation.',35008],
  ['RRB_NTPC','Mathematics','Percentage','medium','A railway station records 800 passengers on Monday and 1,000 on Tuesday. By what percentage did the number of passengers increase?','25%',['20%','22.5%','30%'],'The increase is 200 on a base of 800. Percentage increase = 200/800 × 100 = 25%.','Percentage change','Use the original day’s count as the base.',36001],
  ['RRB_NTPC','Mathematics','Time Speed Distance','medium','A train travels 180 km in 3 hours at a constant speed. How far will it travel in 5 hours at the same speed?','300 km',['270 km','320 km','360 km'],'Speed = 180/3 = 60 km/h. In 5 hours the distance is 60 × 5 = 300 km.','Speed and distance','Find the constant speed first, then multiply by the new time.',36002],
  ['RRB_NTPC','Reasoning','Coding-Decoding','medium','If each letter is replaced by the next letter in the English alphabet, how is TRAIN coded?','USBJO',['USBJN','TSCJO','VSBJO'],'T→U, R→S, A→B, I→J and N→O, giving USBJO.','Letter coding','Shift every letter exactly one place forward.',36003],
  ['RRB_NTPC','Reasoning','Syllogism','medium','Statements: All locomotives are vehicles. Some vehicles are electric. Conclusions: (I) Some locomotives are electric. (II) All locomotives are vehicles. Which follows?','Only conclusion II',['Only conclusion I','Both conclusions I and II','Neither conclusion I nor II'],'Conclusion II is directly stated. The electric vehicles need not include locomotives, so conclusion I does not follow.','Logical deduction','Do not assume overlap between two subsets of the same larger group.',36004],
  ['RRB_NTPC','General Awareness','Indian Geography','medium','Which river is known as the “Dakshin Ganga” in India?','Godavari',['Krishna','Kaveri','Mahanadi'],'The Godavari is commonly known as the Dakshin Ganga because of its length and importance in peninsular India.','Indian rivers','Recall the major peninsular river associated with this sobriquet.',36005],
  ['RRB_NTPC','General Awareness','Science','medium','Which component of blood is primarily responsible for carrying oxygen?','Red blood cells',['White blood cells','Platelets','Plasma proteins'],'Red blood cells contain haemoglobin, which binds and transports oxygen.','Human physiology','Relate oxygen transport to the blood component containing haemoglobin.',36006],
  ['RRB_NTPC','General Awareness','Static GK','medium','The headquarters of the Railway Board is located in:','New Delhi',['Mumbai','Kolkata','Chennai'],'The Railway Board is headquartered in New Delhi.','Railway awareness','Recall the national administrative headquarters of Indian Railways.',36007],
  // December 2026 exam-oriented expansion: original reviewed practice, not official PYQs.
  ['UPSC_CSE','Polity','Constitution','medium','With reference to the Finance Commission of India, which statement is correct?','It is constituted by the President under Article 280',['It is a statutory body created by an ordinary law','It is chaired ex officio by the Prime Minister','It submits its report only to the Rajya Sabha'],'Article 280 provides for the President to constitute a Finance Commission, normally every five years or earlier.','Constitutional bodies','Remember the constitutional article and the appointing authority.',45001],
  ['UPSC_CSE','Geography','Indian Geography','medium','A rain-shadow region is most likely to occur on which side of a mountain range?','The leeward side',['The windward side','The side facing the equator in every case','Only along the coastline'],'Moist air rises on the windward slope, cools and releases precipitation; descending air on the leeward side is drier.','Indian climate and rainfall','Link orographic rainfall with the dry leeward side.',45002],
  ['UPSC_CSE','Economics','Indian Economy','hard','If the Cash Reserve Ratio (CRR) is increased, what is the most direct effect on a bank, other things equal?','A larger share of its deposits must be kept as cash balance with the RBI',['It can lend a larger share of deposits immediately','Its statutory liquidity requirement is automatically abolished','The face value of its government securities rises'],'CRR is the proportion of a bank’s net demand and time liabilities that must be maintained as cash balance with the RBI.','Monetary policy instruments','Do not confuse CRR, maintained with RBI, with SLR, maintained in specified liquid assets.',45003],
  ['UPSC_CSE','Environment','Ecology','medium','In an ecological pyramid, which pyramid is always upright?','Pyramid of energy',['Pyramid of biomass in every ecosystem','Pyramid of numbers in every ecosystem','All three pyramids'],'Energy decreases at each successive trophic level because much is dissipated, so the energy pyramid is always upright.','Ecosystem structure and energy flow','Energy transfer is unidirectional and inefficient between trophic levels.',45004],
  ['UPSC_CSAT','Quantitative Aptitude','Time Speed Distance','medium','A person travels equal distances at 30 km/h and 60 km/h. What is the average speed for the whole journey?','40 km/h',['45 km/h','42 km/h','50 km/h'],'For equal distances, average speed = 2ab/(a+b) = 2×30×60/90 = 40 km/h.','Average speed','For equal distances, use the harmonic mean, not the arithmetic mean.',45005],
  ['UPSC_CSAT','Reasoning','Syllogism','medium','Statements: All reports are documents. No document is anonymous. Which conclusion necessarily follows?','No report is anonymous',['Some reports are anonymous','All documents are reports','No anonymous item is a report, but only if some reports exist'],'Every report belongs to the set of documents, and no document is anonymous; therefore no report is anonymous.','Logical deduction','Translate each statement into set relationships before evaluating conclusions.',45006],
  ['SSC_CGL','Quantitative Aptitude','Ratio & Proportion','medium','The ratio of incomes of A and B is 5:7 and their total income is ₹48,000. What is B’s income?','₹28,000',['₹20,000','₹24,000','₹30,000'],'Total parts = 12. One part = ₹48,000/12 = ₹4,000; B receives 7 parts = ₹28,000.','Ratio and proportion','Divide the total by the sum of ratio parts.',45007],
  ['SSC_CGL','Reasoning','Syllogism','medium','Statements: Some pens are pencils. All pencils are wooden. Which conclusion follows?','Some pens are wooden',['All pens are wooden','No pen is wooden','All wooden objects are pencils'],'The pens that are pencils must be wooden because every pencil is wooden.','Syllogism','Carry the “some” overlap through the universal statement.',45008],
  ['SSC_CGL','English','Error Spotting','medium','Choose the part containing an error: “One of my friends / have qualified / the examination / this year.”','have qualified',['One of my friends','the examination','this year'],'The subject head is “One”, which is singular; the verb should be “has qualified”.','Subject–verb agreement','The phrase “of my friends” does not change the singular subject “One”.',45009],
  ['SSC_CHSL','Quantitative Aptitude','Averages','easy','The average of five numbers is 24. If one number, 30, is removed, what is the average of the remaining four numbers?','22.5',['21','23','24'],'The total of five numbers is 5×24 = 120. After removing 30, the remaining total is 90; 90/4 = 22.5.','Averages','Convert the average into a total before removing a value.',45010],
  ['SSC_CHSL','Reasoning','Coding-Decoding','easy','If CAT is coded as DBU by shifting each letter one place forward, how is DOG coded?','EPH',['EOG','FPI','DNG'],'D→E, O→P and G→H, so DOG becomes EPH.','Letter coding','Apply the same shift to every letter, without changing the order.',45011],
  ['SSC_CHSL','English','Vocabulary','medium','Choose the antonym of “reluctant”.','Willing',['Hesitant','Unwilling','Doubtful'],'Reluctant means unwilling or hesitant; willing is its opposite.','Antonyms','Use the core meaning of the word, not just a similar-sounding option.',45012],
  ['RRB_NTPC','Mathematics','Time Speed Distance','medium','A train 180 metres long crosses a pole in 12 seconds. What is its speed in km/h?','54 km/h',['45 km/h','60 km/h','72 km/h'],'Speed = 180/12 = 15 m/s. Converting to km/h: 15×18/5 = 54 km/h.','Train speed','When crossing a pole, distance travelled equals the train length.',45013],
  ['RRB_NTPC','Reasoning','Series','medium','Find the missing number: 3, 8, 15, 24, 35, ?','48',['44','46','50'],'The differences are 5, 7, 9 and 11; the next difference is 13. Therefore 35 + 13 = 48.','Number series','Check successive differences when the terms do not follow a simple multiplication rule.',45014],
  ['RRB_NTPC','General Awareness','Indian Polity','medium','Which constitutional body conducts elections to Parliament and State Legislatures in India?','Election Commission of India',['Union Public Service Commission','Finance Commission','National Human Rights Commission'],'Article 324 vests the superintendence, direction and control of elections in the Election Commission.','Constitutional bodies','Associate Article 324 with the Election Commission.',45015]

];

function addReviewedExamItems(addForExam) {
  for (const item of REVIEWED_EXAM_ITEMS) {
    const [examId,subject,topic,difficulty,text,correct,distractors,explanation,concept,tip,seed] = item;
    const q = numericQuestion(examId,subject,topic,text,correct,distractors,explanation,
      'Exam-realism reviewed: ' + concept,tip,seed,difficulty);
    addForExam(examId,subject,topic,[q]);
  }
}

function buildPriorityQuestionBank(exams, topics) {
  const rows = [];
  const seenQuestionKeys = new Set();
  const byId = Object.fromEntries(exams.map(e => [e.id,e]));
  function addForExam(examId, sectionSubject, topic, questions) {
    const exam = byId[examId];
    if (!exam || !exam.pattern.sections.some(s => s.subject === sectionSubject)) return;
    const allowed = topics[sectionSubject] || [];
    for (const q of questions) {
      const rowTopic = q.topic && allowed.includes(q.topic) ? q.topic : topic;
      if (allowed.length && !allowed.includes(rowTopic)) throw new Error("Invalid topic " + rowTopic + " for " + sectionSubject);
      const uniqueKey = examId + "\\u0000" + sectionSubject + "\\u0000" + String(q.text || '').trim().toLowerCase();
      if (seenQuestionKeys.has(uniqueKey)) continue;
      seenQuestionKeys.add(uniqueKey);
      rows.push({ ...q, exam_id: examId, subject: sectionSubject, topic: rowTopic });
    }
  }
  // UPSC CSE Prelims GS: statement-combination practice across all six syllabus domains.
  const upscMap = [
    ["History","Modern India","History"],["Geography","Indian Geography","Geography"],["Polity","Constitution","Polity"],
    ["Economics","Indian Economy","Economics"],["Environment","Ecology","Environment"],["General Awareness","Static GK","GeneralAwareness"]
  ];
  for (let d = 0; d < upscMap.length; d++) {
    const [subject,topic,key] = upscMap[d];
    addForExam("UPSC_CSE", subject, topic, statementQuestions("UPSC_CSE",subject,topic,FACTS[key] || FACTS[key],90,1000+d*100));
  }
  // CSAT: a deeper pool for quantitative aptitude, reasoning and comprehension.
  addForExam("UPSC_CSAT","Quantitative Aptitude","Percentage",quantitativeQuestions("UPSC_CSAT","Quantitative Aptitude",180,2000));
  addForExam("UPSC_CSAT","Reasoning","Series",reasoningQuestions("UPSC_CSAT","Reasoning",180,3000));
  addForExam("UPSC_CSAT","English","Comprehension",englishQuestions("UPSC_CSAT","English",180,4000,"csat"));
  // RRB Group D CEN 09/2025: current 2026 CBT syllabus coverage.
  // All generated items remain ADMIN_PRACTICE, never claimed as official PYQs.
  addForExam("RRB_GROUP_D","General Science","Physics",statementQuestions("RRB_GROUP_D","General Science","Physics",FACTS.RailwayPhysics,150,15000));
  addForExam("RRB_GROUP_D","General Science","Chemistry",statementQuestions("RRB_GROUP_D","General Science","Chemistry",FACTS.RailwayChemistry,150,15200));
  addForExam("RRB_GROUP_D","General Science","Life Sciences",statementQuestions("RRB_GROUP_D","General Science","Life Science",FACTS.RailwayLifeScience,150,15400));
  addForExam("RRB_GROUP_D","Mathematics","Percentage",quantitativeQuestions("RRB_GROUP_D","Mathematics",180,16000));
  addForExam("RRB_GROUP_D","Reasoning","Series",reasoningQuestions("RRB_GROUP_D","Reasoning",180,17000));
  addForExam("RRB_GROUP_D","General Awareness","Static GK",statementQuestions("RRB_GROUP_D","General Awareness","Static GK",FACTS.RailwayStaticGK,150,18000));
  addForExam("RRB_GROUP_D","General Awareness","Current Affairs",statementQuestions("RRB_GROUP_D","General Awareness","Current Affairs",FACTS.RailwayCurrentAffairs,100,18200));
  addForExam("RRB_GROUP_D","General Awareness","Current Affairs",statementQuestions("RRB_GROUP_D","General Awareness","Current Affairs",FACTS.RailwayCurrentAffairsNov,100,18400));
  // SSC CGL Tier-I: speed/accuracy-oriented four-section banks.
  addForExam("SSC_CGL","Reasoning","Series",reasoningQuestions("SSC_CGL","Reasoning",150,5000));
  const sscGA = Object.values(FACTS).flatMap((facts,di) => statementQuestions("SSC_CGL","General Awareness",di === 5 ? "Science" : "Static GK",facts,25,6000+di*100)).slice(0,150);
  addForExam("SSC_CGL","General Awareness","Static GK",sscGA.map(q => ({...q,topic:q.topic==="Science"?"Science":"Static GK"})));
  addForExam("SSC_CGL","Quantitative Aptitude","Percentage",quantitativeQuestions("SSC_CGL","Quantitative Aptitude",150,7000));
  addForExam("SSC_CGL","English","Grammar",englishQuestions("SSC_CGL","English",150,8000,"ssc"));
  // SSC CHSL Tier-I: 10+2-level practice across all four objective sections.
  // These are authored ADMIN_PRACTICE questions, not verified previous-year questions.
  addForExam("SSC_CHSL","Quantitative Aptitude","Percentage",quantitativeQuestions("SSC_CHSL","Quantitative Aptitude",120,21000));
  addForExam("SSC_CHSL","Reasoning","Series",reasoningQuestions("SSC_CHSL","Reasoning",120,22000));
  addForExam("SSC_CHSL","English","Grammar",englishQuestions("SSC_CHSL","English",120,23000,"ssc"));
  const chslFacts = Object.values(FACTS).flatMap((facts,di) => statementQuestions("SSC_CHSL","General Awareness",di === 5 ? "Science" : "Static GK",facts,24,24000+di*100)).slice(0,120);
  addForExam("SSC_CHSL","General Awareness","Static GK",chslFacts.map(q => ({...q,topic:q.topic==="Science"?"Science":"Static GK"})));
  // SSC CHSL Tier-I expansion: add a second, distinct batch at 10+2 exam level.
  // Keep English and Quant separate from railway banks; GA topics follow CHSL syllabus.
  addForExam("SSC_CHSL","Quantitative Aptitude","Percentage",quantitativeQuestions("SSC_CHSL","Quantitative Aptitude",120,41000));
  addForExam("SSC_CHSL","Reasoning","Series",reasoningQuestions("SSC_CHSL","Reasoning",120,42000));
  addForExam("SSC_CHSL","English","Grammar",englishQuestions("SSC_CHSL","English",120,43000,"ssc"));
  addForExam("SSC_CHSL","General Awareness","Static GK",statementQuestions("SSC_CHSL","General Awareness","Static GK",FACTS.GeneralAwareness,25,44000));
  addForExam("SSC_CHSL","General Awareness","Indian History",statementQuestions("SSC_CHSL","General Awareness","Indian History",FACTS.History,25,44100));
  addForExam("SSC_CHSL","General Awareness","Indian Geography",statementQuestions("SSC_CHSL","General Awareness","Indian Geography",FACTS.Geography,25,44200));
  addForExam("SSC_CHSL","General Awareness","Indian Polity",statementQuestions("SSC_CHSL","General Awareness","Indian Polity",FACTS.Polity,25,44300));
  addForExam("SSC_CHSL","General Awareness","Indian Economy",statementQuestions("SSC_CHSL","General Awareness","Indian Economy",FACTS.Economics,25,44400));
  addForExam("SSC_CHSL","General Awareness","Science",statementQuestions("SSC_CHSL","General Awareness","Science",FACTS.RailwayPhysics,25,44500));
  // RRB NTPC CBT-1: original exam-level MCQs across all three sections.
  // Shared Reasoning and General Awareness items are also eligible for CHSL Practice.
  // Railway Mathematics stays mapped to NTPC only; no English section exists in CBT-1.
  addForExam("RRB_NTPC","Mathematics","Percentage",quantitativeQuestions("RRB_NTPC","Mathematics",120,37000));
  addForExam("RRB_NTPC","Reasoning","Series",reasoningQuestions("RRB_NTPC","Reasoning",120,38000));
  addForExam("RRB_NTPC","General Awareness","Static GK",statementQuestions("RRB_NTPC","General Awareness","Static GK",FACTS.GeneralAwareness,25,39000));
  addForExam("RRB_NTPC","General Awareness","Indian History",statementQuestions("RRB_NTPC","General Awareness","Indian History",FACTS.History,25,39100));
  addForExam("RRB_NTPC","General Awareness","Indian Geography",statementQuestions("RRB_NTPC","General Awareness","Indian Geography",FACTS.Geography,25,39200));
  addForExam("RRB_NTPC","General Awareness","Indian Polity",statementQuestions("RRB_NTPC","General Awareness","Indian Polity",FACTS.Polity,25,39300));
  addForExam("RRB_NTPC","General Awareness","Indian Economy",statementQuestions("RRB_NTPC","General Awareness","Indian Economy",FACTS.Economics,25,39400));
  addForExam("RRB_NTPC","General Awareness","Science",statementQuestions("RRB_NTPC","General Awareness","Science",FACTS.RailwayPhysics,25,39500));
  // RBI Grade B Phase-I: broad static/economy/financial awareness plus aptitude.
  const rbiFacts = Object.values(FACTS).concat([BANKING_FACTS]);
  const rbiGA = rbiFacts.flatMap((facts,di) => statementQuestions("RBI_B","General Awareness",di === 5 ? "Science" : "Static GK",facts,35,9000+di*100)).slice(0,240);
  addForExam("RBI_B","General Awareness","Static GK",rbiGA.map(q => ({...q,topic:q.topic==="Science"?"Science":"Static GK"})));
  addForExam("RBI_B","Quantitative Aptitude","Percentage",quantitativeQuestions("RBI_B","Quantitative Aptitude",100,11000));
  addForExam("RBI_B","Reasoning","Series",reasoningQuestions("RBI_B","Reasoning",100,12000));
  addForExam("RBI_B","English","Grammar",englishQuestions("RBI_B","English",100,13000,"ssc"));
  addReviewedExamItems(addForExam);
  return rows;
}
module.exports = { buildPriorityQuestionBank, FACTS, BANKING_FACTS, quantitativeQuestions, reasoningQuestions, englishQuestions, statementQuestions };
