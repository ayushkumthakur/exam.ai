// Syllabus-mapped starter MCQs for IGNOU BSCM Semester 1 theory courses.
// These are authored revision questions, not official/verified PYQs.
// Laboratory courses and Semester 2 subjects are intentionally excluded.
const BANK = [
  // BBYCT-131: Biodiversity (Microbes, Algae, Fungi and Archegoniates)
  ['Botany (BBYCT-131)','Microbes','Which structure is responsible for genetic material transfer between bacterial cells during conjugation?',['Pilus','Flagellum','Capsule','Ribosome'],0,'A sex pilus helps establish contact between donor and recipient bacterial cells during conjugation.'],
  ['Botany (BBYCT-131)','Microbes','Which group of organisms lacks a membrane-bound nucleus?',['Fungi','Bacteria','Algae','Bryophytes'],1,'Bacteria are prokaryotes and do not possess a membrane-bound nucleus.'],
  ['Botany (BBYCT-131)','Algae','The main photosynthetic pigment in green algae is:',['Chlorophyll a and b','Chlorophyll a and c','Fucoxanthin only','Phycoerythrin only'],0,'Green algae characteristically contain chlorophyll a and b.'],
  ['Botany (BBYCT-131)','Algae','The cell wall of many diatoms is mainly composed of:',['Cellulose','Chitin','Silica','Lignin'],2,'Diatom frustules are impregnated with silica and consist of two overlapping halves.'],
  ['Botany (BBYCT-131)','Fungi','The principal structural component of most fungal cell walls is:',['Peptidoglycan','Chitin','Silica','Pectin'],1,'Chitin is a major structural polysaccharide in fungal cell walls.'],
  ['Botany (BBYCT-131)','Fungi','A lichen is a symbiotic association between a fungus and:',['A bacterium only','A moss','An alga or cyanobacterium','A fern'],2,'The fungal partner provides structure and protection; the photosynthetic partner supplies carbohydrates.'],
  ['Botany (BBYCT-131)','Bryophytes','Bryophytes are commonly called amphibians of the plant kingdom because they:',['Live only in water','Require water for fertilisation','Have seeds','Have vascular tissue'],1,'Their motile male gametes need a film of water to reach the egg.'],
  ['Botany (BBYCT-131)','Bryophytes','In bryophytes, the dominant and conspicuous generation is the:',['Sporophyte','Gametophyte','Embryo','Seed'],1,'The gametophyte is the dominant independent plant body in bryophytes.'],
  ['Botany (BBYCT-131)','Pteridophytes','Which feature distinguishes pteridophytes from bryophytes?',['Flowers','Seeds','Well-developed vascular tissues','Fruits'],2,'Pteridophytes possess xylem and phloem but do not produce seeds or flowers.'],
  ['Botany (BBYCT-131)','Pteridophytes','The sori in many ferns are clusters of:',['Roots','Sporangia','Antheridia','Archegonia'],1,'Sori are groups of sporangia, commonly found on the underside of fern fronds.'],
  ['Botany (BBYCT-131)','Microbes','Cyanobacteria are important in many ecosystems because some species can:',['Fix atmospheric nitrogen','Produce chitin','Form seeds','Make lignin'],0,'Certain cyanobacteria possess nitrogen-fixing cells called heterocysts.'],
  ['Botany (BBYCT-131)','Algae','Agar is commercially obtained mainly from:',['Red algae','Brown algae','Green algae','Diatoms'],0,'Agar is extracted from certain red algae such as Gelidium and Gracilaria.'],
  ['Botany (BBYCT-131)','Fungi','The thread-like filaments forming the body of most fungi are called:',['Hyphae','Rhizoids','Stolons','Setae'],0,'A mass or network of hyphae forms the mycelium of a fungus.'],
  ['Botany (BBYCT-131)','Bryophytes','The sporophyte of a moss is generally differentiated into:',['Root, stem and leaves','Foot, seta and capsule','Thallus and rhizoids','Cone and seed'],1,'A typical moss sporophyte consists of a foot, seta and capsule.'],
  ['Botany (BBYCT-131)','Pteridophytes','The prothallus of a typical homosporous fern is its:',['Sporophyte','Gametophyte','Embryo','Spore capsule'],1,'A fern spore germinates into a small, usually photosynthetic gametophyte called the prothallus.'],

  // BCHCT-131: Atomic Structure, Bonding, General Organic Chemistry and Aliphatic Hydrocarbons
  ['Chemistry (BCHCT-131)','Atomic Structure','The maximum number of electrons in a shell with principal quantum number n is:',['2n','2n²','n²','n+2'],1,'The maximum shell capacity is given by the formula 2n².'],
  ['Chemistry (BCHCT-131)','Atomic Structure','The azimuthal quantum number for a p-subshell is:',['0','1','2','3'],1,'The p-subshell corresponds to l = 1.'],
  ['Chemistry (BCHCT-131)','Atomic Structure','The number of orbitals in a d-subshell is:',['3','5','7','10'],1,'For l = 2, the number of orbitals is 2l + 1 = 5.'],
  ['Chemistry (BCHCT-131)','Chemical Bonding','The bond formed by complete transfer of electron(s) is generally called:',['Covalent bond','Ionic bond','Hydrogen bond','Metallic bond'],1,'Ionic bonding involves electrostatic attraction between oppositely charged ions formed after electron transfer.'],
  ['Chemistry (BCHCT-131)','Chemical Bonding','According to VSEPR theory, the shape of methane (CH4) is:',['Linear','Trigonal planar','Tetrahedral','Bent'],2,'Four bonding pairs around carbon arrange tetrahedrally to minimise repulsion.'],
  ['Chemistry (BCHCT-131)','Chemical Bonding','The bond order of O2 according to molecular orbital theory is:',['1','1.5','2','3'],2,'Bond order = (bonding electrons − antibonding electrons)/2 = 2 for O2.'],
  ['Chemistry (BCHCT-131)','Stereochemistry','Compounds that are non-superimposable mirror images are called:',['Diastereomers','Enantiomers','Conformers','Constitutional isomers'],1,'Enantiomers are a pair of non-superimposable mirror-image stereoisomers.'],
  ['Chemistry (BCHCT-131)','Stereochemistry','Geometrical isomerism in alkenes arises mainly because of:',['Free rotation around C=C','Restricted rotation around C=C','Rotation around C-C single bond','Ionic bonding'],1,'The pi bond prevents free rotation around the carbon-carbon double bond.'],
  ['Chemistry (BCHCT-131)','Stereochemistry','A carbon atom attached to four different groups is commonly called a:',['Carbanion','Chiral centre','Carbonyl carbon','Bridgehead carbon'],1,'A tetrahedral carbon attached to four different substituents is a stereogenic/chiral centre.'],
  ['Chemistry (BCHCT-131)','Organic Reactions','A species that accepts an electron pair to form a covalent bond is a:',['Nucleophile','Electrophile','Free radical','Base only'],1,'An electrophile is electron-deficient and accepts an electron pair.'],
  ['Chemistry (BCHCT-131)','Organic Reactions','Homolytic bond cleavage produces:',['Two ions','Two free radicals','A carbocation only','A carbanion only'],1,'In homolysis each atom takes one electron from the shared bond, producing radicals.'],
  ['Chemistry (BCHCT-131)','Hydrocarbons','The general formula of an open-chain alkane is:',['CnH2n','CnH2n+2','CnH2n−2','CnHn'],1,'A saturated acyclic hydrocarbon has the formula CnH2n+2.'],
  ['Chemistry (BCHCT-131)','Hydrocarbons','The major product of addition of HBr to propene under ordinary conditions is:',['1-bromopropane','2-bromopropane','1,2-dibromopropane','Propane'],1,'In the absence of peroxide, Markovnikov addition gives 2-bromopropane as the major product.'],
  ['Chemistry (BCHCT-131)','Hydrocarbons','The hybridisation of each carbon atom in ethyne is:',['sp','sp²','sp³','dsp²'],0,'Each carbon in ethyne is sp-hybridised, giving a linear arrangement.'],
  ['Chemistry (BCHCT-131)','Hydrocarbons','Aromaticity in benzene is associated with:',['Six localised sigma electrons only','A delocalised system of six pi electrons','An sp3 ring','Alternating ionic bonds'],1,'Benzene has a cyclic, conjugated, planar system with six delocalised pi electrons and follows the 4n+2 rule.'],

  // BPCG-171: General Psychology
  ['General Psychology (BPCG-171)','Foundations and Methods','Psychology is most broadly defined as the scientific study of:',['Only mental illness','Behaviour and mental processes','Only the brain','Dreams alone'],1,'Psychology studies observable behaviour as well as underlying mental processes.'],
  ['General Psychology (BPCG-171)','Foundations and Methods','Which method involves an in-depth study of one individual or a small group?',['Survey method','Case study','Laboratory experiment only','Content analysis only'],1,'A case study examines an individual, group or situation in considerable depth.'],
  ['General Psychology (BPCG-171)','Biological Bases','The basic structural and functional unit of the nervous system is the:',['Neuron','Nephron','Alveolus','Hormone'],0,'Neurons are specialised cells that receive and transmit information.'],
  ['General Psychology (BPCG-171)','Biological Bases','The part of a neuron that usually receives incoming signals is the:',['Axon terminal','Dendrite','Myelin sheath','Node of Ranvier'],1,'Dendrites receive signals and conduct them towards the cell body.'],
  ['General Psychology (BPCG-171)','Attention and Perception','Selective attention refers to:',['Attending to every stimulus equally','Focusing on selected information while filtering other input','Storing all information permanently','Forgetting without interference'],1,'Selective attention prioritises relevant stimuli while limiting processing of competing input.'],
  ['General Psychology (BPCG-171)','Attention and Perception','The Gestalt principle that we tend to perceive nearby elements as a group is:',['Proximity','Closure','Continuity','Figure-ground'],0,'The law of proximity groups elements that are close to one another.'],
  ['General Psychology (BPCG-171)','Learning and Memory','Learning by association between two stimuli is classically explained by:',['Classical conditioning','Insight learning only','Observational forgetting','Sensory adaptation'],0,'Classical conditioning involves learning an association between stimuli.'],
  ['General Psychology (BPCG-171)','Learning and Memory','The memory system that briefly holds a small amount of information for active use is:',['Sensory register','Working memory','Long-term memory only','Procedural memory only'],1,'Working memory temporarily maintains and manipulates information during ongoing tasks.'],
  ['General Psychology (BPCG-171)','Motivation, Emotion and Personality','The theory that arranges human needs in a hierarchy is associated with:',['Ivan Pavlov','Abraham Maslow','B. F. Skinner','Jean Piaget'],1,'Maslow proposed a hierarchy of needs, from physiological needs to self-actualisation.'],
  ['General Psychology (BPCG-171)','Motivation, Emotion and Personality','A relatively stable pattern of thoughts, feelings and behaviour is commonly described as:',['Reflex','Personality','Sensation','Drive reduction'],1,'Personality refers to enduring patterns that influence how a person thinks, feels and behaves.'],
  ['General Psychology (BPCG-171)','Foundations and Methods','In an experiment, the variable deliberately manipulated by the researcher is the:',['Dependent variable','Independent variable','Extraneous result','Control score'],1,'The independent variable is manipulated to observe its effect on the dependent variable.'],
  ['General Psychology (BPCG-171)','Biological Bases','The central nervous system consists of the:',['Brain and spinal cord','Cranial nerves only','Glands and muscles','Heart and lungs'],0,'The brain and spinal cord together form the central nervous system.'],
  ['General Psychology (BPCG-171)','Attention and Perception','The process of organising and interpreting sensory information is called:',['Sensation','Perception','Motivation','Reinforcement'],1,'Perception gives meaning to sensory input through organisation and interpretation.'],
  ['General Psychology (BPCG-171)','Learning and Memory','In operant conditioning, behaviour is shaped mainly by its:',['Consequences','Colour','Genetic code only','Sensory threshold'],0,'Operant conditioning explains how consequences such as reinforcement and punishment affect behaviour.'],
  ['General Psychology (BPCG-171)','Motivation, Emotion and Personality','The bodily changes that prepare an organism to respond to a stimulus are an important component of:',['Emotion','Perception only','Language','Long-term memory'],0,'Emotions include physiological arousal, subjective experience and behavioural expression.']
];

function buildBscmSem1QuestionBank() {
  return BANK.map(([subject, topic, text, options, answer, explanation], index) => ({
    exam_id: 'BSCM_SEM1',
    subject,
    topic,
    difficulty: 'medium',
    text,
    options,
    answer,
    explanation,
    concept: topic,
    tip: 'Revise the related IGNOU study-material unit and check why each distractor is incorrect.',
    source_type: 'ADMIN_PRACTICE',
    seed_order: index + 1
  }));
}

module.exports = { buildBscmSem1QuestionBank };
