'use strict';

// Original RRB NTPC Undergraduate CBT-1 practice items.
// Answers and explanations were independently checked while authoring.
// These are NOT copied from, or represented as, official previous-year questions.
function item(subject, topic, difficulty, text, options, answer, explanation, concept) {
  return {
    exam_id: 'RRB_NTPC', subject, topic, difficulty, text, options, answer, explanation,
    concept: 'Exam-realism reviewed: Independently checked original practice item; not an official PYQ. ' + concept,
    tip: 'Read the complete question, check the units or conditions, and eliminate options systematically.',
    source_type: 'REVIEWED_PRACTICE'
  };
}

const QUESTIONS = [
  // MATHEMATICS — easy
  item('Mathematics','Percentage','easy','What is 25% of 640?',['120','140','160','180'],2,'25% = 1/4; 640 ÷ 4 = 160.','Percentage'),
  item('Mathematics','Decimals & Fractions','easy','What is 3/5 of 250?',['125','150','175','200'],1,'250 × 3/5 = 50 × 3 = 150.','Fractions'),
  item('Mathematics','LCM & HCF','easy','Find the HCF of 24 and 36.',['6','8','12','18'],2,'The greatest number that divides both 24 and 36 is 12.','HCF'),
  item('Mathematics','Decimals & Fractions','easy','Express 0.75 as a fraction in its simplest form.',['1/2','2/3','3/4','4/5'],2,'0.75 = 75/100 = 3/4 after dividing numerator and denominator by 25.','Decimal conversion'),
  item('Mathematics','Percentage','easy','A number 200 is increased by 15%. What is the new number?',['215','225','230','240'],2,'15% of 200 is 30; the new number is 200 + 30 = 230.','Percentage increase'),
  item('Mathematics','Averages','easy','Find the average of 12, 16, 20 and 24.',['16','18','20','22'],1,'Average = (12 + 16 + 20 + 24)/4 = 72/4 = 18.','Arithmetic mean'),
  item('Mathematics','Ratio & Proportion','easy','A sum of ₹250 is divided in the ratio 2:3. Find the larger share.',['₹100','₹125','₹150','₹175'],2,'Total parts = 5; one part = ₹50. The larger share is 3 × 50 = ₹150.','Ratio'),
  item('Mathematics','Simple & Compound Interest','easy','Find the simple interest on ₹1,200 at 5% per annum for 2 years.',['₹100','₹110','₹120','₹140'],2,'SI = PRT/100 = 1200 × 5 × 2/100 = ₹120.','Simple interest'),
  item('Mathematics','Time Speed Distance','easy','Convert 54 km/h into metres per second.',['12 m/s','15 m/s','18 m/s','20 m/s'],1,'To convert km/h to m/s, multiply by 5/18: 54 × 5/18 = 15 m/s.','Speed conversion'),
  item('Mathematics','Decimals & Fractions','easy','Evaluate 2/3 + 1/6.',['1/2','2/3','5/6','1'],2,'Using denominator 6: 2/3 = 4/6; 4/6 + 1/6 = 5/6.','Fraction addition'),

  item('Mathematics','Percentage','easy','What is 10% of 450?',['35','40','45','50'],2,'10% means one-tenth; 450 ÷ 10 = 45.','Percentage'),

  // MATHEMATICS — medium
  item('Mathematics','Time & Work','medium','A can complete a work in 15 days and B in 10 days. In how many days can they complete it together?',['5 days','6 days','8 days','12 days'],1,'Their combined daily work is 1/15 + 1/10 = 1/6. Therefore, they finish in 6 days.','Combined work'),
  item('Mathematics','Profit & Loss','medium','An article is bought for ₹800 and sold for ₹920. What is the profit percentage?',['12%','15%','18%','20%'],1,'Profit = 920 − 800 = ₹120. Profit percentage = 120/800 × 100 = 15%.','Profit percentage'),
  item('Mathematics','Simple & Compound Interest','medium','What is the compound interest on ₹1,000 at 10% per annum for 2 years, compounded annually?',['₹200','₹210','₹220','₹240'],1,'Amount = 1000 × 1.1 × 1.1 = ₹1,210; compound interest = ₹210.','Compound interest'),
  item('Mathematics','Time Speed Distance','medium','A train moving at 72 km/h crosses a pole in 15 seconds. Find the length of the train.',['250 m','280 m','300 m','320 m'],2,'72 km/h = 20 m/s. Length = speed × time = 20 × 15 = 300 m.','Train length'),
  item('Mathematics','Mensuration','medium','The length and breadth of a rectangle are 18 cm and 12 cm. Find its perimeter.',['48 cm','54 cm','60 cm','72 cm'],2,'Perimeter = 2(l + b) = 2(18 + 12) = 60 cm.','Rectangle perimeter'),
  item('Mathematics','Time & Work','medium','15 workers complete a job in 12 days. At the same rate, how many days will 20 workers take?',['8 days','9 days','10 days','11 days'],1,'Total work = 15 × 12 = 180 worker-days. Required time = 180/20 = 9 days.','Inverse proportion'),
  item('Mathematics','Ratio & Proportion','medium','The ratio of boys to girls in a class is 7:5. If there are 48 students, how many are girls?',['18','20','24','28'],1,'Total parts = 12; one part = 48/12 = 4. Girls = 5 × 4 = 20.','Ratio'),
  item('Mathematics','Averages','medium','The average of 5 numbers is 18. If a sixth number, 30, is added, what is the new average?',['19','20','21','22'],1,'The first five sum to 5 × 18 = 90. New average = (90 + 30)/6 = 20.','Average'),
  item('Mathematics','Profit & Loss','medium','An article marked at ₹2,000 is sold at a discount of 10%. Find its selling price.',['₹1,700','₹1,750','₹1,800','₹1,900'],2,'Discount = 10% of 2,000 = ₹200. Selling price = ₹2,000 − ₹200 = ₹1,800.','Discount'),
  item('Mathematics','Algebra','medium','If 2x + 3 = 17, what is the value of x?',['5','6','7','8'],2,'2x = 17 − 3 = 14; dividing by 2 gives x = 7.','Linear equation'),
  item('Mathematics','LCM & HCF','medium','Find the LCM of 18 and 24.',['48','60','72','96'],2,'18 = 2 × 3² and 24 = 2³ × 3. LCM = 2³ × 3² = 72.','LCM'),

  // MATHEMATICS — hard (upper end of the UG CBT-1 range)
  item('Mathematics','Time Speed Distance','hard','A train 180 m long crosses a 270 m platform in 30 seconds. Find its speed in km/h.',['48 km/h','50 km/h','54 km/h','60 km/h'],2,'Total distance = 180 + 270 = 450 m. Speed = 450/30 = 15 m/s = 15 × 18/5 = 54 km/h.','Train and platform'),
  item('Mathematics','Profit & Loss','hard','A shopkeeper allows successive discounts of 20% and 10% on an article marked at ₹2,500. Find the selling price.',['₹1,750','₹1,800','₹1,850','₹2,000'],1,'After 20% discount: ₹2,000. After a further 10% discount: ₹1,800.','Successive discounts'),
  item('Mathematics','Ratio & Proportion','hard','A and B share ₹2,500 in the ratio 3:2. How much more does A receive than B?',['₹250','₹400','₹500','₹750'],2,'Difference = (3 − 2) parts out of 5 = 2,500/5 = ₹500.','Ratio distribution'),
  item('Mathematics','Simple & Compound Interest','hard','Find the compound interest on ₹10,000 at 10% per annum for one year, compounded half-yearly.',['₹1,000','₹1,025','₹1,050','₹1,100'],1,'Half-yearly rate = 5%; two periods. Amount = 10,000 × 1.05² = ₹11,025; CI = ₹1,025.','Half-yearly compounding'),
  item('Mathematics','Time Speed Distance','hard','A person travels equal distances at 40 km/h and 60 km/h. What is the average speed for the whole journey?',['45 km/h','48 km/h','50 km/h','52 km/h'],1,'For equal distances, average speed = 2uv/(u+v) = 2×40×60/100 = 48 km/h.','Average speed'),

  item('Mathematics','LCM & HCF','medium','Find the HCF of 48 and 60.',['6','10','12','15'],2,'48 = 2⁴ × 3 and 60 = 2² × 3 × 5. The common prime factors give HCF = 12.','HCF'),
  item('Mathematics','Mensuration','medium','Find the area of a circle of radius 7 cm. Use π = 22/7.',['144 cm²','154 cm²','164 cm²','176 cm²'],1,'Area = πr² = (22/7) × 7 × 7 = 154 cm².','Circle area'),
  item('Mathematics','Profit & Loss','medium','An article is bought for ₹500 and sold for ₹450. What is the loss percentage?',['5%','8%','10%','12%'],2,'Loss = ₹50. Loss percentage = 50/500 × 100 = 10%.','Loss percentage'),
  item('Mathematics','Time Speed Distance','medium','How much time is required to cover 60 km at a constant speed of 30 km/h?',['1 hour','1.5 hours','2 hours','2.5 hours'],2,'Time = distance/speed = 60/30 = 2 hours.','Time calculation'),

  // REASONING — easy
  item('Reasoning','Series','easy','Find the next number: 2, 6, 12, 20, 30, __.',['36','40','42','44'],2,'The terms are 1×2, 2×3, 3×4, 4×5 and 5×6. Next is 6×7 = 42.','Number series'),
  item('Reasoning','Series','easy','Find the next term: 3, 9, 27, 81, __.',['162','189','216','243'],3,'Each term is multiplied by 3. Therefore, 81 × 3 = 243.','Geometric series'),
  item('Reasoning','Analogy','easy','64 : 8 :: 121 : ?',['9','10','11','12'],2,'8 is the square root of 64. Similarly, the square root of 121 is 11.','Number analogy'),
  item('Reasoning','Coding-Decoding','easy','If CAT is coded as DBU by moving each letter one step forward, how is DOG coded?',['EPH','EOG','FPH','EPG'],0,'D→E, O→P and G→H. Hence DOG becomes EPH.','Letter coding'),
  item('Reasoning','Classification','easy','Choose the number that is different from the others.',['16','25','36','63'],3,'16, 25 and 36 are perfect squares; 63 is not a perfect square.','Odd one out'),
  item('Reasoning','Blood Relations','easy','A is the sister of B. B is the father of C. How is A related to C?',['Mother','Paternal aunt','Sister','Grandmother'],1,'A is the sister of C’s father, so A is C’s paternal aunt.','Family relation'),
  item('Reasoning','Direction Sense','easy','Ravi walks 5 km north and then 5 km south. Where is he from his starting point?',['5 km north','5 km south','At the starting point','5 km east'],2,'The northward and southward movements cancel each other.','Direction'),
  item('Reasoning','Series','easy','Complete the letter series: AZ, BY, CX, DW, __.',['EU','EV','FU','FV'],1,'The first letters move forward A, B, C, D, E; the second move backward Z, Y, X, W, V.','Letter series'),
  item('Reasoning','Analogy','easy','Book is related to Reading in the same way as Food is related to __.',['Cooking','Eating','Buying','Serving'],1,'A book is used for reading; food is used for eating.','Word analogy'),
  item('Reasoning','Order & Ranking','easy','In a class of 18 students, Ravi is 7th from the top. What is his rank from the bottom?',['10th','11th','12th','13th'],2,'Rank from bottom = 18 − 7 + 1 = 12th.','Ranking'),

  item('Reasoning','Series','easy','Complete the letter series: A, C, E, G, __.',['H','I','J','K'],1,'The series advances by two letters each time: A, C, E, G, I.','Letter series'),

  // REASONING — medium
  item('Reasoning','Syllogism','medium','Statements: All pens are tools. All tools are useful. Conclusions: I. All pens are useful. II. All useful things are pens.',['Only conclusion I follows','Only conclusion II follows','Both conclusions follow','Neither conclusion follows'],0,'All pens belong to the set of tools, and all tools are useful. Thus I follows; the reverse claim II does not.','Syllogism'),
  item('Reasoning','Direction Sense','medium','Meena walks 4 km east, turns left and walks 3 km, then turns left and walks 4 km. Where is she from the starting point?',['3 km north','3 km south','4 km east','At the starting point'],0,'The east and west movements cancel. The remaining displacement is 3 km north.','Direction'),
  item('Reasoning','Coding-Decoding','medium','If RAIL is coded as 18-1-9-12 using letter positions, what is the code for TRAIN?',['20-18-1-9-14','20-17-1-9-14','19-18-1-9-14','20-18-2-9-14'],0,'T=20, R=18, A=1, I=9 and N=14 in the English alphabet.','Alphabet coding'),
  item('Reasoning','Blood Relations','medium','Pointing to a woman, Arun says, “She is the daughter of the only son of my grandfather.” How is the woman related to Arun?',['Mother','Sister','Daughter','Aunt'],1,'The only son of Arun’s grandfather is Arun’s father. His daughter is Arun’s sister.','Family relation'),
  item('Reasoning','Classification','medium','Choose the pair that does not follow the same relationship.',['3 : 9','4 : 16','5 : 25','6 : 30'],3,'In the first three pairs, the second number is the square of the first. 6² is 36, not 30.','Number relationship'),
  item('Reasoning','Series','medium','Find the missing number: 5, 11, 23, 47, __.',['89','93','95','97'],2,'Each term is twice the previous term plus 1: 47 × 2 + 1 = 95.','Number series'),
  item('Reasoning','Order & Ranking','medium','A is taller than B but shorter than C. D is shorter than B. Who is the tallest?',['A','B','C','D'],2,'The order is C > A > B > D. Therefore, C is tallest.','Ranking'),
  item('Reasoning','Mathematical Operations','medium','If + means × and × means −, what is 8 + 3 × 4?',['12','16','20','28'],2,'Replace the signs: 8 × 3 − 4 = 24 − 4 = 20.','Symbol substitution'),
  item('Reasoning','Analogy','medium','Island is related to Ocean in the same way as Oasis is related to __.',['Mountain','Desert','River','Forest'],1,'An island is surrounded by ocean; an oasis is a fertile spot within a desert.','Word analogy'),
  item('Reasoning','Venn Diagrams','medium','Which relationship is correct for Roses, Flowers and Animals?',['Roses inside Flowers; Animals separate','Flowers inside Roses; Animals overlap','All three sets overlap','Roses and Animals inside Flowers'],0,'Every rose is a flower, while animals are a separate category from flowers.','Set relation'),
  item('Reasoning','Series','medium','Find the next number: 7, 14, 28, 56, __.',['84','98','112','120'],2,'Each term is twice the preceding term. The next term is 56 × 2 = 112.','Number series'),
  item('Reasoning','Coding-Decoding','medium','In a code, TABLE is written as UBCMF. How is CHAIR written using the same rule?',['DIBJS','DIBIR','DHBJS','DIBKS'],0,'Each letter is replaced by the next letter: C→D, H→I, A→B, I→J, R→S.','Letter coding'),
  item('Reasoning','Blood Relations','medium','P is the brother of Q. Q is the mother of R. How is P related to R?',['Father','Maternal uncle','Brother','Grandfather'],1,'P is the brother of R’s mother, so P is R’s maternal uncle.','Family relation'),
  item('Reasoning','Direction Sense','medium','A person faces west, turns 90° clockwise and then 180° anticlockwise. Which direction is the person facing?',['North','South','East','West'],1,'Facing west, 90° clockwise gives north; 180° anticlockwise from north gives south.','Direction'),
  item('Reasoning','Syllogism','medium','Statements: Some trains are buses. All buses are vehicles. Conclusions: I. Some trains are vehicles. II. All trains are vehicles.',['Only I follows','Only II follows','Both follow','Neither follows'],0,'The trains that are buses must be vehicles, so I follows. Nothing establishes that every train is a vehicle.','Syllogism'),

  // REASONING — hard
  item('Reasoning','Puzzles','hard','Five persons P, Q, R, S and T sit in a row. P is left of Q, R is right of Q, S is left of P, and T is right of R. Who sits in the middle?',['P','Q','R','S'],1,'The only order satisfying all conditions is S, P, Q, R, T. Q is in the middle.','Linear arrangement'),
  item('Reasoning','Order & Ranking','hard','In a queue, A is 12th from the front and B is 17th from the back. If 8 persons are between them and A is ahead of B, how many persons are in the queue?',['35','36','37','38'],2,'B is 12 + 8 + 1 = 21st from the front. Total = 21 + 17 − 1 = 37.','Queue ranking'),
  item('Reasoning','Mathematical Operations','hard','If 5 @ 3 = 34 and 6 @ 2 = 40, using the rule a @ b = a² + b², find 7 @ 4.',['55','60','65','70'],2,'7 @ 4 = 7² + 4² = 49 + 16 = 65. Both examples follow the stated rule.','Number operation'),
  item('Reasoning','Series','hard','Find the missing term: 2, 5, 11, 23, 47, __.',['89','93','95','97'],2,'Each term is twice the previous term plus 1. Thus 47 × 2 + 1 = 95.','Number series'),
  item('Reasoning','Venn Diagrams','hard','In a group, 28 people like tea, 22 like coffee and 10 like both. How many like tea or coffee?',['38','40','50','60'],1,'By inclusion-exclusion, n(T ∪ C) = 28 + 22 − 10 = 40.','Set counting'),

  // GENERAL AWARENESS — easy
  item('General Awareness','Railway Awareness','easy','India’s first passenger train ran between which two places in 1853?',['Howrah and Hooghly','Bombay and Thane','Madras and Arakkonam','Delhi and Agra'],1,'The first passenger train in India ran from Bombay (Bori Bunder) to Thane on 16 April 1853.','Indian Railways'),
  item('General Awareness','Indian Polity','easy','On which date was the Constitution of India adopted by the Constituent Assembly?',['15 August 1947','26 November 1949','26 January 1950','2 October 1950'],1,'The Constituent Assembly adopted the Constitution on 26 November 1949; it came into force on 26 January 1950.','Constitution'),
  item('General Awareness','Indian Polity','easy','Which Article of the Constitution guarantees protection of life and personal liberty?',['Article 14','Article 19','Article 21','Article 32'],2,'Article 21 states that no person shall be deprived of life or personal liberty except according to procedure established by law.','Fundamental Rights'),
  item('General Awareness','Indian Economy','easy','The Reserve Bank of India began its operations in which year?',['1930','1935','1947','1950'],1,'The Reserve Bank of India commenced operations on 1 April 1935.','RBI'),
  item('General Awareness','Indian Geography','easy','Which is the largest Indian state by area?',['Madhya Pradesh','Maharashtra','Rajasthan','Uttar Pradesh'],2,'Rajasthan is the largest Indian state by geographical area.','Indian states'),
  item('General Awareness','Science','easy','Deficiency of which vitamin causes scurvy?',['Vitamin A','Vitamin B1','Vitamin C','Vitamin D'],2,'Vitamin C deficiency causes scurvy, which can involve bleeding gums and poor wound healing.','Human health'),
  item('General Awareness','Science','easy','What is the SI unit of force?',['Joule','Watt','Newton','Pascal'],2,'The SI unit of force is the newton (N), equivalent to kg·m/s².','Physics units'),
  item('General Awareness','Science','easy','Photosynthesis in green plants mainly takes place in which cell organelle?',['Mitochondrion','Chloroplast','Nucleus','Ribosome'],1,'Chloroplasts contain chlorophyll and are the main sites of photosynthesis in green plant cells.','Biology'),
  item('General Awareness','Static GK','easy','The United Nations officially came into existence in which year?',['1919','1945','1948','1955'],1,'The UN Charter entered into force on 24 October 1945.','International organisations'),
  item('General Awareness','Static GK','easy','How many bits make one byte?',['4','8','16','32'],1,'One byte consists of 8 bits.','Computer fundamentals'),
  item('General Awareness','Indian Geography','easy','The Tropic of Cancer passes through how many Indian states?',['6','7','8','9'],2,'The Tropic of Cancer passes through eight states in India.','Latitude'),
  item('General Awareness','Science','easy','Which gas is essential for ordinary combustion?',['Nitrogen','Oxygen','Carbon dioxide','Hydrogen'],1,'Oxygen supports combustion; it is not itself a fuel.','Chemistry'),

  item('General Awareness','Static GK','easy','What is the national animal of India?',['Lion','Bengal tiger','Elephant','Leopard'],1,'The tiger, specifically the Bengal tiger, is recognised as India’s national animal.','National symbols'),
  item('General Awareness','Science','easy','Which organ pumps blood throughout the human body?',['Lungs','Liver','Heart','Kidney'],2,'The heart contracts rhythmically to pump blood through the circulatory system.','Human physiology'),

  // GENERAL AWARENESS — medium
  item('General Awareness','Indian History','medium','The Dandi March of 1930 was associated with which movement?',['Khilafat Movement','Civil Disobedience Movement','Quit India Movement','Swadeshi Movement'],1,'Gandhi’s Salt March to Dandi in 1930 became the launch point of the Civil Disobedience Movement.','Freedom struggle'),
  item('General Awareness','Indian History','medium','The Quit India Movement was launched in which year?',['1930','1935','1942','1946'],2,'The Quit India Movement was launched by the Indian National Congress in August 1942.','Freedom struggle'),
  item('General Awareness','Indian Polity','medium','Fundamental Duties were added to the Constitution by which Amendment?',['24th Amendment','42nd Amendment','44th Amendment','52nd Amendment'],1,'The 42nd Constitutional Amendment Act, 1976 added Fundamental Duties through Part IVA.','Constitutional amendments'),
  item('General Awareness','Indian Polity','medium','A Money Bill is defined under which Article of the Constitution?',['Article 108','Article 110','Article 112','Article 123'],1,'Article 110 defines a Money Bill and lists the matters it may contain.','Parliament'),
  item('General Awareness','Indian Economy','medium','The Goods and Services Tax (GST) was implemented in India on which date?',['1 January 2016','1 July 2017','1 April 2018','1 January 2019'],1,'India’s GST regime came into effect on 1 July 2017.','Indian taxation'),
  item('General Awareness','Indian Geography','medium','Chilika Lake in Odisha is best described as which of the following?',['Freshwater lake','Brackish-water coastal lagoon','Artificial reservoir','Glacial lake'],1,'Chilika is a brackish-water coastal lagoon connected to the Bay of Bengal.','Indian lakes'),
  item('General Awareness','Indian Geography','medium','In which direction does the Narmada River generally flow?',['East','West','North','South'],1,'The Narmada flows west through a rift valley and drains into the Arabian Sea.','Indian rivers'),
  item('General Awareness','Science','medium','Which part of the human kidney is the functional unit responsible for filtration and urine formation?',['Neuron','Nephron','Alveolus','Villus'],1,'A nephron filters blood and carries out processes that lead to urine formation.','Human physiology'),
  item('General Awareness','Science','medium','Which metal is liquid at ordinary room temperature?',['Iron','Mercury','Aluminium','Copper'],1,'Mercury is a metal that remains liquid at ordinary room temperature.','Elements'),
  item('General Awareness','Static GK','medium','Where is the headquarters of UNESCO located?',['Geneva','New York','Paris','Rome'],2,'UNESCO is headquartered in Paris, France.','International organisations'),
  item('General Awareness','Indian History','medium','The Permanent Settlement of Bengal was introduced in 1793 under which Governor-General?',['Warren Hastings','Lord Cornwallis','Lord Wellesley','Lord Dalhousie'],1,'Lord Cornwallis introduced the Permanent Settlement in Bengal in 1793.','Modern Indian history'),
  item('General Awareness','Indian Polity','medium','Which House of Parliament is a permanent body and is not subject to dissolution?',['Lok Sabha','Rajya Sabha','Both Houses','Neither House'],1,'The Rajya Sabha is permanent; one-third of its members retire every two years.','Parliament'),
  item('General Awareness','Indian Economy','medium','Which institution replaced the Planning Commission in 2015?',['Finance Commission','NITI Aayog','National Development Council','SEBI'],1,'NITI Aayog was established on 1 January 2015, replacing the Planning Commission.','Economic institutions'),
  item('General Awareness','Static GK','medium','Which type of memory is volatile and normally loses its stored data when power is switched off?',['ROM','RAM','DVD','Hard disk'],1,'RAM is volatile primary memory; its contents are generally lost when power is removed.','Computer memory'),
  item('General Awareness','Railway Awareness','medium','The headquarters of the Railway Board is located in which city?',['Mumbai','Kolkata','New Delhi','Chennai'],2,'The Railway Board is headquartered in New Delhi.','Indian Railways'),
  item('General Awareness','Science','medium','Which blood cells are primarily responsible for carrying oxygen in human blood?',['White blood cells','Platelets','Red blood cells','Lymphocytes'],2,'Red blood cells contain haemoglobin, which binds and transports oxygen.','Human physiology'),
  item('General Awareness','Indian Geography','medium','Which soil type is commonly associated with cotton cultivation in the Deccan region?',['Laterite soil','Black soil','Desert soil','Mountain soil'],1,'Black cotton soil (regur) retains moisture and is suitable for cotton cultivation.','Indian soils'),
  item('General Awareness','Environment','medium','The Ramsar Convention is primarily concerned with the conservation and wise use of what?',['Deserts','Wetlands','Mountains','Coral minerals'],1,'The Ramsar Convention provides an international framework for wetland conservation and wise use.','Environment'),
  item('General Awareness','Science','medium','Which gas is released at the cathode during electrolysis of acidified water?',['Oxygen','Hydrogen','Nitrogen','Chlorine'],1,'Hydrogen ions gain electrons at the cathode and form hydrogen gas.','Electrochemistry'),
  item('General Awareness','Indian History','medium','The Battle of Plassey was fought in which year?',['1757','1764','1773','1857'],0,'The Battle of Plassey was fought in 1757 between the forces of Siraj-ud-Daulah and the East India Company.','Modern Indian history'),

  // GENERAL AWARENESS — hard
  item('General Awareness','Indian Polity','hard','Which Article provides for the Comptroller and Auditor General of India?',['Article 124','Article 148','Article 280','Article 324'],1,'Article 148 provides for the office of the Comptroller and Auditor General of India.','Constitutional bodies'),
  item('General Awareness','Indian Polity','hard','The superintendence, direction and control of elections to Parliament and State Legislatures are vested in which body under Article 324?',['Finance Commission','Union Public Service Commission','Election Commission of India','Inter-State Council'],2,'Article 324 vests these election-related powers in the Election Commission of India.','Constitutional bodies'),
  item('General Awareness','Indian Polity','hard','The <u>73rd Constitutional Amendment</u> is principally associated with which institution?',['Municipalities','Panchayati Raj institutions','Co-operative societies','Fundamental Duties'],1,'The 73rd Amendment gave constitutional status to Panchayati Raj institutions and added Part IX.','Local self-government'),
  item('General Awareness','Indian Polity','medium','The <u>First Schedule</u> of the Constitution contains which information?',['Languages recognised in the Eighth Schedule','States and Union Territories','Allocation of seats in the Rajya Sabha','Forms of oath'],1,'The First Schedule lists the States and Union Territories and their territorial jurisdictions.','Constitutional schedules'),
  item('General Awareness','Indian Geography','hard','Which Indian river flows through a rift valley between the Vindhya and Satpura ranges?',['Godavari','Narmada','Mahanadi','Kaveri'],1,'The Narmada flows westward through a rift valley between the Vindhya and Satpura ranges.','Indian physiography'),
  item('General Awareness','Indian Economy','hard','Which of the following is the correct description of the Cash Reserve Ratio (CRR)?',['Share of deposits banks must keep as cash balance with RBI','Share of loans banks must lend to agriculture','Tax charged on cash withdrawals','Minimum capital ratio of insurance companies'],0,'CRR is the prescribed share of a bank’s net demand and time liabilities maintained as cash balance with the RBI.','Monetary policy'),
  item('General Awareness','Science','hard','Which statement about sound is correct?',['Sound travels through vacuum','Sound is a transverse wave in air','Sound needs a material medium','Sound travels fastest in vacuum'],2,'Sound is a mechanical wave and requires a material medium; it cannot propagate through a vacuum.','Waves'),
  item('General Awareness','Indian History','hard','The Simon Commission was boycotted in India mainly because it had no members from which group?',['British Parliament','Indian people','Indian princely states','Indian Civil Service'],1,'The all-British Simon Commission had no Indian members, prompting widespread protests.','Constitutional developments'),
  item('General Awareness','Environment','hard','Which international agreement controls the production and consumption of many ozone-depleting substances?',['Kyoto Protocol','Montreal Protocol','Ramsar Convention','Basel Convention'],1,'The Montreal Protocol phases out ozone-depleting substances such as CFCs.','International environmental agreements')
];

module.exports = { QUESTIONS };
