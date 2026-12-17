// grammar-data.js

const grammarLibrary = [
  {
    id: "basic-grammar",
    title: "📗 Basic Grammar (પાયાનું વ્યાકરણ)",
    topics: [
      {
        name: "Articles (A, An, The)",
        explanation: "A અને An નો ઉપયોગ એકવચન (Singular) નામ સાથે થાય છે. જો શબ્દનો ઉચ્ચાર સ્વર (Vowel - a, e, i, o, u) થી શરૂ થાય તો 'An' વપરાય, અને વ્યંજન (Consonant) થી શરૂ થાય તો 'A' વપરાય. 'The' નો ઉપયોગ ચોક્કસ વસ્તુ માટે થાય છે.",
        examples: [
          "I saw an elephant. (મેં એક હાથી જોયો.)",
          "She is a doctor. (તે ડૉક્ટર છે.)",
          "The sun rises in the east. (સૂર્ય પૂર્વમાં ઉગે છે.)"
        ]
      },
      {
        name: "Parts of Speech (શબ્દભેદ)",
        explanation: "અંગ્રેજીમાં 8 પ્રકારના શબ્દભેદ હોય છે: Noun (નામ), Pronoun (સર્વનામ), Verb (ક્રિયાપદ), Adjective (વિશેષણ), Adverb (ક્રિયાવિશેષણ), Preposition (સંબંધબોધક), Conjunction (જોડક), Interjection (ઉદ્ગાર).",
        examples: [
          "Ram (Noun) is a good (Adjective) boy.",
          "He (Pronoun) runs (Verb) fast (Adverb)."
        ]
      },
      {
        name: "Singular and Plural (એકવચન અને બહુવચન)",
        explanation: "એક વસ્તુ દર્શાવે તો Singular અને એકથી વધુ વસ્તુ દર્શાવે તો Plural વપરાય. સામાન્ય રીતે શબ્દની પાછળ 's' કે 'es' લગાડવાથી Plural બને છે.",
        examples: [
          "Boy (છોકરો) -> Boys (છોકરાઓ)",
          "Box (બોક્સ) -> Boxes (બોક્સો)",
          "Man (માણસ) -> Men (માણસો) (અપવાદ)"
        ]
      },
      {
        name: "Subject-Verb Agreement (કર્તા-ક્રિયા સંવાદ)",
        explanation: "વાક્યમાં કર્તા (Subject) એકવચન હોય તો ક્રિયાપદ (Verb) માં 's' કે 'es' લાગે છે. જો કર્તા બહુવચન હોય તો ક્રિયાપદ સાદું રહે છે.",
        examples: [
          "He plays. (તે રમે છે.) -> They play. (તેઓ રમે છે.)",
          "The dog barks. (કૂતરો ભસે છે.) -> The dogs bark. (કૂતરા ભસે છે.)"
        ]
      }
    ]
  },
  {
    id: "tenses",
    title: "📘 Tenses (કાળ)",
    topics: [
      {
        name: "Present Simple Tense",
        explanation: "જે કામ રોજ થાય છે, કુદરતી સત્ય છે અથવા આદત છે તે માટે વપરાય છે. (He/She/It સાથે ક્રિયાપદમાં 's' કે 'es' લાગે છે.)",
        examples: [
          "I go to school every day. (હું રોજ શાળાએ જાઉં છું.)",
          "He plays cricket. (તે ક્રિકેટ રમે છે.)"
        ]
      },
      {
        name: "Present Continuous Tense",
        explanation: "જે કામ અત્યારે ચાલુ છે તે માટે. (am/is/are + verb + ing).",
        examples: [
          "I am studying right now. (હું અત્યારે ભણી રહ્યો છું.)",
          "They are playing football. (તેઓ ફૂટબોલ રમી રહ્યા છે.)"
        ]
      },
      {
        name: "Past Simple Tense",
        explanation: "જે કામ ભૂતકાળમાં પૂરું થઈ ગયું છે તે માટે વપરાય છે. સામાન્ય રીતે ક્રિયાપદની પાછળ 'ed' લાગે છે (નિયમિત ક્રિયાપદો માટે).",
        examples: [
          "I went to Mumbai yesterday. (હું ગઈકાલે મુંબઈ ગયો હતો.)",
          "She played tennis. (તેણીએ ટેનિસ રમ્યું હતું.)"
        ]
      },
      {
        name: "Future Simple Tense",
        explanation: "જે કામ ભવિષ્યમાં થવાનું છે તે માટે વપરાય છે. (will + verb).",
        examples: [
          "I will call you tomorrow. (હું તમને કાલે ફોન કરીશ.)",
          "They will win the match. (તેઓ મેચ જીતશે.)"
        ]
      }
    ]
  },
  {
    id: "vocabulary",
    title: "📕 Vocabulary (શબ્દભંડોળ)",
    topics: [
      {
        name: "Synonyms (સમાનાર્થી શબ્દો)",
        explanation: "જે શબ્દોનો અર્થ સરખો હોય તેવા શબ્દોને Synonyms કહેવાય.",
        examples: [
          "Happy = Joyful, Cheerful",
          "Big = Large, Huge",
          "Fast = Quick, Rapid"
        ]
      },
      {
        name: "Antonyms (વિરુદ્ધાર્થી શબ્દો)",
        explanation: "જે શબ્દોનો અર્થ એકબીજાથી વિરુદ્ધ હોય તેવા શબ્દોને Antonyms કહેવાય.",
        examples: [
          "Hot x Cold",
          "Good x Bad",
          "Day x Night"
        ]
      },
      {
        name: "Idioms (રૂઢિપ્રયોગ)",
        explanation: "જેનો શબ્દશઃ અર્થ ન થાય, પણ અલગ જ અર્થ થાય તેવા શબ્દસમૂહોને Idioms કહેવાય.",
        examples: [
          "A piece of cake = ખૂબ સહેલું કામ",
          "Hit the sack = ઊંઘવા જવું",
          "Break the ice = વાતચીત શરૂ કરવી"
        ]
      }
    ]
  },
  {
    id: "common-mistakes",
    title: "📓 Common Mistakes (સામાન્ય ભૂલો)",
    topics: [
      {
        name: "Their / There / They're",
        explanation: "Their = તેમનું (Possession), There = ત્યાં (Place), They're = They are (તેઓ છે).",
        examples: [
          "Their house is big. (તેમનું ઘર મોટું છે.)",
          "Go over there. (ત્યાં જાઓ.)",
          "They're playing. (તેઓ રમી રહ્યા છે.)"
        ]
      },
      {
        name: "Affect vs Effect",
        explanation: "Affect એ ક્રિયાપદ (Verb) છે જેનો અર્થ થાય 'અસર કરવી'. Effect એ નામ (Noun) છે જેનો અર્થ થાય 'પરિણામ'.",
        examples: [
          "The weather affects my mood. (હવામાન મારા મૂડ પર અસર કરે છે.)",
          "The medicine had a good effect. (દવાનું સારું પરિણામ આવ્યું.)"
        ]
      }
    ]
  }
];