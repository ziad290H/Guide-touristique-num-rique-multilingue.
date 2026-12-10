export type Locale = "fr" | "en" | "ar"
export type Category = "Monuments" | "Museums" | "Neighborhoods" | "Activities" | "Food"
export type City = {
  id: string
  imageKey: string
  name: string
  arabic: string
  image: string
  imageAlt: Record<Locale, string>
  region: string
  description: string
  descriptions: Record<Locale, string>
  lat: number
  lng: number
}
export type Place = {
  id: string
  city: string
  category: Category
  name: Record<Locale, string>
  description: Record<Locale, string>
  lat: number
  lng: number
  price: number
  duration: number
  hours: string
  images: [string, string]
  imageAlts?: [Record<Locale, string>, Record<Locale, string>]
  popularity: number
}

const citiesData: Array<{
  imageKey: string
  name: string
  arabic: string
  region: string
  lat: number
  lng: number
  descriptions: Record<Locale, string>
  imageAlt: Record<Locale, string>
}> = [
  {
    imageKey: "marrakech",
    name: "Marrakech",
    arabic: "مراكش",
    region: "Marrakech-Safi",
    lat: 31.6295,
    lng: -7.9811,
    descriptions: {
      fr: "Ville impériale au pied du Haut Atlas, célèbre pour sa médina, la Koutoubia et la place Jemaa el-Fna.",
      en: "Imperial city at the foot of the High Atlas, known for its medina, the Koutoubia Mosque, and Jemaa el-Fna.",
      ar: "مدينة إمبراطورية عند سفح الأطلس الكبير، تشتهر بمدينتها العتيقة ومسجد الكتبية وساحة جامع الفنا.",
    },
    imageAlt: {
      fr: "Minaret de la mosquée Koutoubia entouré de palmiers et d’une fontaine en zellige à Marrakech",
      en: "Koutoubia Mosque minaret framed by palm gardens and a blue zellige fountain in Marrakech",
      ar: "صومعة مسجد الكتبية وسط حدائق النخيل ونافورة الزليج الأزرق في مراكش",
    },
  },
  {
    imageKey: "fes",
    name: "Fès",
    arabic: "فاس",
    region: "Fès-Meknès",
    lat: 34.0331,
    lng: -5.0003,
    descriptions: {
      fr: "Capitale spirituelle et artisanale du Maroc, abritant la médina historique de Fès el-Bali et l'université Al Quaraouiyine.",
      en: "Morocco's spiritual and craft capital, home to the historic medina of Fès el-Bali and Al Quaraouiyine.",
      ar: "العاصمة الروحية والحرفية للمغرب، وتضم المدينة العتيقة لفاس البالي وجامعة القرويين.",
    },
    imageAlt: {
      fr: "Porte Bab Bou Jeloud ornée de zellige bleu à l'entrée de la médina de Fès",
      en: "Bab Bou Jeloud gate decorated with blue zellige tilework at the entrance to Fès medina",
      ar: "باب أبي الجنود المزخرف بالزليج الأزرق عند مدخل المدينة العتيقة لفاس",
    },
  },
  {
    imageKey: "chefchaouen",
    name: "Chefchaouen",
    arabic: "شفشاون",
    region: "Tanger-Tétouan",
    lat: 35.1688,
    lng: -5.2636,
    descriptions: {
      fr: "Ville perchée dans les montagnes du Rif, reconnue pour ses ruelles chaulées de bleu et son artisanat montagnard.",
      en: "Mountain town nestled in the Rif range, recognized for its blue-washed alleys and local crafts.",
      ar: "مدينة جبلية في جبال الريف، تشتهر بأزقتها المطلية بالأزرق وحرفها التقليدية.",
    },
    imageAlt: {
      fr: "Ruelle peinte en bleu dans la médina de Chefchaouen",
      en: "Blue-painted narrow street in the medina of Chefchaouen",
      ar: "زقاق مطلي باللون الأزرق في المدينة العتيقة لشفشاون",
    },
  },
  {
    imageKey: "casablanca",
    name: "Casablanca",
    arabic: "الدار البيضاء",
    region: "Casablanca-Settat",
    lat: 33.5731,
    lng: -7.5898,
    descriptions: {
      fr: "Métropole économique sur la côte atlantique, mêlant patrimoine Art déco et la monumentale mosquée Hassan II.",
      en: "Economic metropolis on the Atlantic coast, combining Art Deco heritage with the monumental Hassan II Mosque.",
      ar: "الحاضرة الاقتصادية على الساحل الأطلسي، تجمع بين عمارة الآرت ديكو ومسجد الحسن الثاني.",
    },
    imageAlt: {
      fr: "Mosquée Hassan II au bord de l'océan Atlantique à Casablanca",
      en: "Hassan II Mosque overlooking the Atlantic Ocean in Casablanca",
      ar: "مسجد الحسن الثاني المطل على المحيط الأطلسي في الدار البيضاء",
    },
  },
  {
    imageKey: "rabat",
    name: "Rabat",
    arabic: "الرباط",
    region: "Rabat-Salé",
    lat: 34.0209,
    lng: -6.8416,
    descriptions: {
      fr: "Capitale administrative du Maroc à l'embouchure du Bouregreg, entre la kasbah des Oudayas, jardins et avenues modernes.",
      en: "Administrative capital of Morocco at the Bouregreg estuary, uniting the Kasbah of the Udayas, gardens, and modern avenues.",
      ar: "العاصمة الإدارية للمغرب عند مصب نهر أبي رقراق، بين قصبة الأوداية والحدائق والشوارع الحديثة.",
    },
    imageAlt: {
      fr: "Ruelle bleue et blanche à l'intérieur de la kasbah des Oudayas à Rabat",
      en: "Blue-and-white alley inside the Kasbah of the Udayas in Rabat",
      ar: "زقاق أزرق وأبيض داخل قصبة الأوداية في الرباط",
    },
  },
  {
    imageKey: "essaouira",
    name: "Essaouira",
    arabic: "الصويرة",
    region: "Marrakech-Safi",
    lat: 31.5085,
    lng: -9.7595,
    descriptions: {
      fr: "Cité portuaire fortifiée sur l'Atlantique, appréciée pour ses remparts du XVIIIe siècle, son port de pêche et les alizés.",
      en: "Fortified Atlantic port town valued for its 18th-century ramparts, fishing harbor, and steady trade winds.",
      ar: "مدينة ساحلية محصنة على الأطلسي، تشتهر بأسوارها التاريخية وميناء الصيد ورياحها اللطيفة.",
    },
    imageAlt: {
      fr: "Port de pêche d'Essaouira vu à travers les remparts de la Sqala",
      en: "Essaouira fishing harbor seen through the historic Sqala ramparts",
      ar: "ميناء الصيد في الصويرة كما يظهر من خلال أسوار السقالة التاريخية",
    },
  },
  {
    imageKey: "tangier",
    name: "Tangier",
    arabic: "طنجة",
    region: "Tanger-Tétouan",
    lat: 35.7595,
    lng: -5.834,
    descriptions: {
      fr: "Porte maritime sur le détroit de Gibraltar, marquée par sa kasbah perchée, sa médina et une longue histoire cosmopolite.",
      en: "Maritime gateway on the Strait of Gibraltar, shaped by its hilltop kasbah, medina, and cosmopolitan heritage.",
      ar: "بوابة بحرية على مضيق جبل طارق، تتميز بقصبتها المرتفعة ومدينتها العتيقة وتاريخها العريق.",
    },
    imageAlt: {
      fr: "Vue sur les maisons et ruelles de la médina de Tanger",
      en: "View over the whitewashed houses and lanes of Tangier's medina",
      ar: "إطلالة على بيوت وأزقة المدينة العتيقة في طنجة",
    },
  },
  {
    imageKey: "meknes",
    name: "Meknès",
    arabic: "مكناس",
    region: "Fès-Meknès",
    lat: 33.8935,
    lng: -5.5473,
    descriptions: {
      fr: "Ancienne capitale impériale de Moulay Ismaïl, connue pour ses portes monumentales, ses greniers et la proximité de Volubilis.",
      en: "Former imperial capital of Moulay Ismaïl, known for monumental gates, historic granaries, and nearby Volubilis.",
      ar: "عاصمة إمبراطورية سابقة في عهد المولى إسماعيل، تشتهر بأبوابها الضخمة ومآثرها التاريخية وقربها من وليلي.",
    },
    imageAlt: {
      fr: "Porte monumentale Bab Mansour à Meknès",
      en: "Monumental Bab Mansour gateway in Meknès",
      ar: "بوابة باب المنصور الأثرية في مكناس",
    },
  },
  {
    imageKey: "ouarzazate",
    name: "Ouarzazate",
    arabic: "ورزازات",
    region: "Drâa-Tafilalet",
    lat: 30.9335,
    lng: -6.937,
    descriptions: {
      fr: "Carrefour des vallées présahariennes, célèbre pour ses kasbahs en terre crue, Aït Benhaddou et ses studios de cinéma.",
      en: "Crossroads of pre-Saharan valleys, noted for earthen kasbahs, nearby Aït Benhaddou, and film studios.",
      ar: "ملتقى الواحات والوديان الجنوبية، تشتهر بقصباتها الطينية وقصر آيت بن حدو واستوديوهات السينما.",
    },
    imageAlt: {
      fr: "Ksar en terre d'Aït Benhaddou près de Ouarzazate",
      en: "Earthen ksar of Aït Benhaddou near Ouarzazate",
      ar: "قصر آيت بن حدو الطيني قرب ورزازات",
    },
  },
  {
    imageKey: "agadir",
    name: "Agadir",
    arabic: "أكادير",
    region: "Souss-Massa",
    lat: 30.4278,
    lng: -9.5981,
    descriptions: {
      fr: "Grande station balnéaire de la côte du Souss, dotée d'une large baie sableuse, de la colline d'Oufella et du Souk El Had.",
      en: "Major coastal city in the Souss region, featuring a wide sandy bay, the Oufella hilltop kasbah, and Souk El Had.",
      ar: "مدينة ساحلية في جهة سوس ماسة، تتميز بشاطئها الرملي الواسع وتلة قصبة أكادير أوفلا وسوق الأحد.",
    },
    imageAlt: {
      fr: "Plage et baie d'Agadir dominées par la colline de la Kasbah",
      en: "Agadir beach and bay overlooked by the Kasbah hill",
      ar: "شاطئ وخليج أكادير وتطل عليهما تلة القصبة",
    },
  },
  {
    imageKey: "merzouga",
    name: "Merzouga",
    arabic: "مرزوكة",
    region: "Drâa-Tafilalet",
    lat: 31.0802,
    lng: -4.0134,
    descriptions: {
      fr: "Porte du Sahara aux pieds des grandes dunes dorées de l'Erg Chebbi, réputée pour les bivouacs, la musique gnaoua et les ciels étoilés.",
      en: "Saharan gateway at the edge of Erg Chebbi's towering golden dunes, renowned for desert camps, Gnawa music, and starlit skies.",
      ar: "بوابة الصحراء عند سفوح الكثبان الذهبية لعرق الشبي، وتشتهر بالمخيمات الصحراوية وموسيقى كناوة وسمائها المرصعة بالنجوم.",
    },
    imageAlt: {
      fr: "Coucher de soleil sur les dunes dorées d'Erg Chebbi à Merzouga",
      en: "Sunset over the golden sand dunes of Erg Chebbi in Merzouga",
      ar: "غروب الشمس فوق الكثبان الرملية الذهبية لعرق الشبي في مرزوكة",
    },
  },
  {
    imageKey: "dakhla",
    name: "Dakhla",
    arabic: "الداخلة",
    region: "Dakhla-Oued Ed-Dahab",
    lat: 23.6848,
    lng: -15.957,
    descriptions: {
      fr: "Presqu'île du Grand Sud entre océan Atlantique et dunes sahariennes, célèbre pour sa lagune turquoise et les sports de glisse.",
      en: "Southern peninsula meeting the Atlantic Ocean and Saharan dunes, celebrated for its turquoise lagoon and wind sports.",
      ar: "شبه جزيرة في الجنوب المغربي حيث يلتقي المحيط الأطلسي بالكثبان الصحراوية، وتشتهر ببحيرتها الفيروزية والرياضات البحرية.",
    },
    imageAlt: {
      fr: "Kitesurf sur la lagune turquoise de Dakhla face aux dunes",
      en: "Kitesurfers gliding across Dakhla's turquoise lagoon framed by desert dunes",
      ar: "التزلج الشراعي فوق بحيرة الداخلة الفيروزية أمام الكثبان الرملية",
    },
  },
  {
    imageKey: "tetouan",
    name: "Tétouan",
    arabic: "تطوان",
    region: "Tanger-Tétouan",
    lat: 35.5889,
    lng: -5.3626,
    descriptions: {
      fr: "La Colombe blanche adossée au Rif, connue pour sa médina classée à l'UNESCO, son héritage andalou et la place El Feddan.",
      en: "The White Dove set against the Rif mountains, noted for its UNESCO medina, Andalusian heritage, and El Feddan square.",
      ar: "الحمامة البيضاء المتكئة على جبال الريف، وتشتهر بمدينتها العتيقة المصنفة تراثًا عالميًا وإرثها الأندلسي وساحة الفدان.",
    },
    imageAlt: {
      fr: "Toits blancs de la médina de Tétouan avec les montagnes du Rif en toile de fond",
      en: "Whitewashed rooftops of Tétouan's medina backed by the Rif mountains",
      ar: "الأسطح البيضاء للمدينة العتيقة لتطوان مع جبال الريف في الخلفية",
    },
  },
  {
    imageKey: "el-jadida",
    name: "El Jadida",
    arabic: "الجديدة",
    region: "Casablanca-Settat",
    lat: 33.2316,
    lng: -8.5007,
    descriptions: {
      fr: "Cité atlantique fortifiée abritant l'ancienne cité portugaise de Mazagan, ses remparts maritimes et sa célèbre citerne souterraine.",
      en: "Fortified Atlantic town housing the former Portuguese city of Mazagan, maritime ramparts, and vaulted underground cistern.",
      ar: "مدينة أطلسية محصنة تحتضن الحي البرتغالي التاريخي مازاغان وأسوارها البحرية ومسقاتها البرتغالية الشهيرة.",
    },
    imageAlt: {
      fr: "Porte fortifiée des remparts de la Cité Portugaise de Mazagan à El Jadida",
      en: "Fortified sea gate in the Portuguese Citadel of Mazagan in El Jadida",
      ar: "البوابة المحصنة في أسوار الحي البرتغالي مازاغان بالجديدة",
    },
  },
  {
    imageKey: "ifrane",
    name: "Ifrane",
    arabic: "إفران",
    region: "Fès-Meknès",
    lat: 33.5228,
    lng: -5.111,
    descriptions: {
      fr: "Station d'altitude du Moyen Atlas entourée de forêts de cèdres, de sources fraîches et d'architecture aux toits pentus.",
      en: "High-altitude Middle Atlas town surrounded by cedar forests, mountain springs, and distinctive pitched-roof architecture.",
      ar: "مدينة جبلية في الأطلس المتوسط تحيط بها غابات الأرز والينابيع العذبة وتتميز بعمارتها ذات الأسقف المائلة.",
    },
    imageAlt: {
      fr: "Bâtiments aux toits en tuiles rouges et jardins verts à Ifrane",
      en: "Red-tiled pitched roofs and manicured gardens in the mountain town of Ifrane",
      ar: "مبانٍ ذات أسقف قرميدية حمراء وحدائق خضراء في مدينة إفران",
    },
  },
  {
    imageKey: "tiznit",
    name: "Tiznit",
    arabic: "تيزنيت",
    region: "Souss-Massa",
    lat: 29.6974,
    lng: -9.7316,
    descriptions: {
      fr: "Cité fortifiée aux remparts ocre et capitale marocaine de l'orfèvrerie d'argent, à quinze kilomètres de la plage d'Aglou.",
      en: "Ochre-walled southern town celebrated as Morocco's capital of silver jewelry, fifteen kilometers from Aglou Beach.",
      ar: "مدينة تاريخية بأسوارها الحمراء وعاصمة الفضة التقليدية بالمغرب، تبعد خمسة عشر كيلومترًا عن شاطئ أكلو.",
    },
    imageAlt: {
      fr: "Place arborée et minaret ocre au cœur de Tiznit",
      en: "Palm-lined square and ochre minaret in the center of Tiznit",
      ar: "ساحة تيزنيت المليئة بالنخيل ومئذنتها بلون المغرة",
    },
  },
  {
    imageKey: "al-hoceima",
    name: "Al Hoceïma",
    arabic: "الحسيمة",
    region: "Tanger-Tétouan",
    lat: 35.2517,
    lng: -3.9372,
    descriptions: {
      fr: "Perle méditerranéenne posée sur les falaises du Rif, reconnue pour la baie de Quemado, Cala Iris et son parc national marin.",
      en: "Mediterranean coastal town perched along the Rif cliffs, noted for Quemado Bay, Cala Iris, and its marine national park.",
      ar: "جوهرة المتوسط على منحدرات جبال الريف، تشتهر بخليج كيمادو وكالا إيريس ومنتزهها الوطني البحري.",
    },
    imageAlt: {
      fr: "Vue panoramique sur les maisons d'Al Hoceïma et la Méditerranée",
      en: "Panoramic view of Al Hoceïma overlooking the Rif headland and Mediterranean Sea",
      ar: "إطلالة بانورامية على مدينة الحسيمة والبحر الأبيض المتوسط",
    },
  },
  {
    imageKey: "taroudant",
    name: "Taroudant",
    arabic: "تارودانت",
    region: "Souss-Massa",
    lat: 30.4703,
    lng: -8.877,
    descriptions: {
      fr: "Cité millénaire de la plaine du Souss entourée de sept kilomètres de remparts en pisé doré, entre souks vivants et palmeraie de Tiout.",
      en: "Ancient Souss Valley town encircled by seven kilometers of golden rammed-earth ramparts, lively souks, and nearby Tiout oasis.",
      ar: "مدينة عريقة في سهل سوس محاطة بسبعة كيلومترات من الأسوار الطينية الذهبية، بين أسواقها الأصيلة وواحة تيوت.",
    },
    imageAlt: {
      fr: "Remparts en pisé doré et palmiers le long des murailles de Taroudant",
      en: "Golden rammed-earth ramparts and palm trees along Taroudant's city walls",
      ar: "الأسوار الطينية الذهبية وأشجار النخيل بمحاذاة مدينة تارودانت",
    },
  },
  {
    imageKey: "asilah",
    name: "Asilah",
    arabic: "أصيلة",
    region: "Tanger-Tétouan",
    lat: 35.4652,
    lng: -6.0341,
    descriptions: {
      fr: "Ville côtière atlantique célèbre pour sa médina blanche peinte de fresques murales, ses bastions maritimes et ses plages paisibles.",
      en: "Atlantic coastal town prized for its whitewashed medina adorned with seasonal murals, sea bastions, and quiet sandy coves.",
      ar: "مدينة ساحلية أطلسية تشتهر بمدينتها العتيقة البيضاء وجدارياتها الفنية وأسوارها البحرية وشواطئها الهادئة.",
    },
    imageAlt: {
      fr: "Remparts maritimes et maisons blanches de la médina d'Asilah face à l'Atlantique",
      en: "Coastal stone ramparts and whitewashed medina houses of Asilah facing the Atlantic",
      ar: "الأسوار البحرية والبيوت البيضاء للمدينة العتيقة بأصيلة المطلة على الأطلسي",
    },
  },
  {
    imageKey: "oujda",
    name: "Oujda",
    arabic: "وجدة",
    region: "Oriental",
    lat: 34.6814,
    lng: -1.9086,
    descriptions: {
      fr: "Métropole de l'Oriental marocain alliant médina millénaire, porte Bab Sidi Abdelwahab, grands parcs et gorges de Zegzel à proximité.",
      en: "Capital of Morocco's Oriental region uniting an ancient medina, Bab Sidi Abdelwahab gate, leafy parks, and nearby Zegzel gorges.",
      ar: "حاضرة جهة الشرق المغربية، تجمع بين مدينتها العتيقة وباب سيدي عبد الوهاب ومنتزهاتها ومضائق زكزل المجاورة.",
    },
    imageAlt: {
      fr: "Porte historique Bab Sidi Abdelwahab à l'entrée de la médina d'Oujda",
      en: "Historic Bab Sidi Abdelwahab gateway entering the medina of Oujda",
      ar: "بوابة باب سيدي عبد الوهاب التاريخية عند مدخل المدينة العتيقة بوجدة",
    },
  },
]

export const cities: City[] = citiesData.map((c) => ({
  id: c.imageKey,
  imageKey: c.imageKey,
  name: c.name,
  arabic: c.arabic,
  image: `/images/cities/${c.imageKey}.webp`,
  imageAlt: c.imageAlt,
  region: c.region,
  description: c.descriptions.fr,
  descriptions: c.descriptions,
  lat: c.lat,
  lng: c.lng,
}))

const titles: [string, string, string, Category, string, string, string, string, number, number][] = [
  ["marrakech", "Jardin Majorelle", "Majorelle Garden", "Activities", "حديقة ماجوريل", "Jardin botanique conçu par Jacques Majorelle dans les années 1920, célèbre pour ses façades bleu cobalt et sa collection de cactus.", "Botanical garden created by Jacques Majorelle in the 1920s, known for its cobalt-blue pavilions and desert flora.", "حديقة نباتية أنشأها جاك ماجوريل في عشرينيات القرن الماضي، تشتهر بمبانيها الزرقاء ومجموعتها الغنية من الصبار.", 150, 90],
  ["marrakech", "Palais Bahia", "Bahia Palace", "Monuments", "قصر الباهية", "Palais du XIXe siècle édifié pour les vizirs de Marrakech, remarquable par ses patios de marbre et ses plafonds en cèdre peint.", "19th-century palace built for Marrakech viziers, notable for marble courtyards and painted cedarwood ceilings.", "قصر من القرن التاسع عشر بُني لوزراء مراكش، يتميز بأفنيته الرخامية وأسقفه الخشبية المنقوشة.", 70, 100],
  ["marrakech", "Médina & souks", "Medina & Souks", "Neighborhoods", "المدينة والأسواق", "Cœur historique de Marrakech classé à l'UNESCO, organisé en quartiers d'artisans du cuir, du cuivre, des épices et du textile.", "UNESCO-listed historic core of Marrakech, organized into traditional guilds for leather, metalwork, spices, and textiles.", "القلب التاريخي لمراكش المصنف ضمن التراث العالمي، يضم أسواقًا متخصصة في الجلد والنحاس والتوابل والنسيج.", 0, 120],
  ["fes", "Médersa Bou Inania", "Bou Inania Madrasa", "Museums", "مدرسة بو عنانية", "École coranique mérinide achevée en 1357, ornée de stuc ciselé, de zellige géométrique et de boiseries en cèdre.", "Marinid theological college completed in 1357, decorated with carved stucco, geometric zellige, and cedar woodwork.", "مدرسة مرينية أُنشئت سنة ١٣٥٧، تتزين بالجبس المنحوت والزليج الهندسي والخشب المنقوش.", 30, 75],
  ["fes", "Tanneries Chouara", "Chouara Tannery", "Activities", "دباغة الشوارة", "Atelier traditionnel de teinture du cuir en plein air datant du XIe siècle, visible depuis les terrasses environnantes.", "Traditional open-air leather dyeing pits operating since the 11th century, viewed from surrounding terraces.", "مدابغ تقليدية في الهواء الطلق تعود للقرن الحادي عشر، يمكن مشاهدتها من الشرفات المطلة عليها.", 0, 45],
  ["fes", "Fondouk Nejjarine", "Fondouk el-Nejjarine", "Museums", "فندق النجارين", "Ancien caravansérail du XVIIIe siècle restauré en musée consacré aux arts et outils traditionnels du travail du bois.", "Restored 18th-century caravanserai housing a museum dedicated to traditional Moroccan woodworking arts and tools.", "خان تاريخي من القرن الثامن عشر جرى ترميمه ليصبح متحفًا لفنون وأدوات النجارة التقليدية.", 20, 60],
  ["chefchaouen", "Place Outa el Hammam", "Outa el Hammam Square", "Neighborhoods", "ساحة وطاء الحمام", "Place centrale pavée de Chefchaouen bordée de cafés, face à la Grande Mosquée et aux murs de la kasbah.", "Central cobbled square of Chefchaouen lined with cafés, facing the Great Mosque and the kasbah walls.", "الساحة الرئيسية المرصوفة في شفشاون، تحيط بها المقاهي وتواجه المسجد الأعظم وأسوار القصبة.", 0, 60],
  ["chefchaouen", "Kasbah de Chefchaouen", "Chefchaouen Kasbah", "Monuments", "قصبة شفشاون", "Forteresse en pisé du XVe siècle abritant des jardins ombragés, d'anciennes cellules et un petit musée ethnographique.", "15th-century rammed-earth fortress enclosing shaded gardens, historic towers, and a small ethnographic museum.", "حصن تاريخي من القرن الخامس عشر يضم حدائق ظليلة وأبراجًا قديمة ومتحفًا إثنوغرافيًا صغيرًا.", 60, 60],
  ["casablanca", "Mosquée Hassan II", "Hassan II Mosque", "Monuments", "مسجد الحسن الثاني", "Édifice religieux inauguré en 1993 sur un promontoire de l'Atlantique, doté d'un minaret de 210 mètres et d'un toit ouvrant.", "Monumental mosque inaugurated in 1993 on an Atlantic promontory, featuring a 210-meter minaret and retractable roof.", "صرح ديني افتُتح سنة ١٩٩٣ على حافة المحيط الأطلسي، يتميز بمئذنته الشاهقة التي يبلغ ارتفاعها ٢١٠ أمتار.", 140, 120],
  ["casablanca", "Villa des Arts", "Villa des Arts", "Museums", "فيلا الفنون", "Résidence Art déco de 1934 transformée en espace d'exposition dédié à l'art contemporain et moderne marocain.", "1934 Art Deco villa converted into an exhibition gallery focused on modern and contemporary Moroccan art.", "فيلا على طراز الآرت ديكو تعود لعام ١٩٣٤، تحولت إلى فضاء لمعارض الفن المغربي الحديث والمعاصر.", 20, 60],
  ["rabat", "Kasbah des Oudayas", "Kasbah of the Udayas", "Monuments", "قصبة الأوداية", "Citadelle almohade du XIIe siècle dominant l'Atlantique, connue pour ses ruelles bleues et le jardin andalou.", "12th-century Almohad citadel overlooking the Atlantic, known for its blue-and-white lanes and Andalusian garden.", "قلعة موحدية من القرن الثاني عشر تطل على المحيط، تشتهر بأزقتها الزرقاء والبيضاء وحديقتها الأندلسية.", 0, 75],
  ["rabat", "Tour Hassan", "Hassan Tower", "Monuments", "صومعة حسان", "Minaret inachevé en grès rouge commencé au XIIe siècle, entouré d'une esplanade de colonnes face au mausolée Mohammed V.", "Unfinished 12th-century red-sandstone minaret surrounded by a forest of columns opposite the Mohammed V Mausoleum.", "صومعة غير مكتملة من الحجر الرملي الأحمر تعود للقرن الثاني عشر، تحيط بها أعمدة أثرية قرب ضريح محمد الخامس.", 0, 45],
  ["essaouira", "Skala de la Ville", "Skala de la Ville", "Monuments", "سقالة المدينة", "Bastion d'artillerie du XVIIIe siècle face à l'océan Atlantique, ponctué de canons anciens et d'échoppes de marqueterie.", "18th-century coastal artillery bastion facing the Atlantic, lined with historic cannons and wood-inlay workshops.", "حصن ساحلي من القرن الثامن عشر يواجه المحيط الأطلسي، يضم مدافع قديمة وورشًا لصناعة الخشب.", 0, 60],
  ["essaouira", "Port & marché aux poissons", "Fishing Port & Fish Market", "Food", "ميناء السمك", "Port de pêche actif aux barques bleues où l'on achète le poisson frais du jour pour le faire griller sur place.", "Working fishing harbor with blue wooden boats where fresh daily catch can be bought and grilled nearby.", "ميناء صيد نشط بقواربه الزرقاء حيث يمكن شراء السمك الطازج وشويه في المطاعم المجاورة.", 100, 75],
  ["essaouira", "Médina d'Essaouira", "Medina of Essaouira", "Neighborhoods", "مدينة الصويرة", "Médina fortifiée au plan régulier du XVIIIe siècle, classée à l'UNESCO pour ses façades blanches et ses volets bleus.", "18th-century walled medina laid out on a grid plan, UNESCO-listed for its whitewashed facades and blue shutters.", "مدينة عتيقة محصنة تعود للقرن الثامن عشر، مصنفة ضمن التراث العالمي بواجهاتها البيضاء ونوافذها الزرقاء.", 0, 90],
  ["tangier", "Cap Spartel", "Cape Spartel", "Activities", "رأس سبارتيل", "Promontoire rocheux à l'extrême nord-ouest du Maroc marquant la rencontre entre l'océan Atlantique et la Méditerranée.", "Rocky headland at Morocco's northwestern tip marking the meeting point of the Atlantic Ocean and Mediterranean Sea.", "رأس صخري في أقصى شمال غرب المغرب يشير إلى نقطة التقاء المحيط الأطلسي بالبحر الأبيض المتوسط.", 30, 60],
  ["tangier", "Musée de la Kasbah", "Kasbah Museum", "Museums", "متحف القصبة", "Ancien palais du sultan Dar el Makhzen présentant des collections archéologiques de la région du détroit de Tanger.", "Former Dar el Makhzen sultan's palace displaying archaeological and cultural collections from the Tangier region.", "قصر دار المخزن السابق الذي يعرض مجموعات أثرية وتاريخية من منطقة طنجة والشمال.", 30, 60],
  ["tangier", "Grand Socco", "Grand Socco", "Neighborhoods", "السوق الكبير", "Place historique reliant la médina de Tanger à la ville nouvelle, bordée par le cinéma Rif et les jardins de la Mendoubia.", "Historic plaza linking Tangier's medina with the modern town, bordered by the Cinémathèque and Mendoubia Gardens.", "ساحة تاريخية تربط المدينة العتيقة لطنجة بالمدينة الحديثة، وتجاورها سينما الريف وحدائق المندوبية.", 0, 45],
  ["meknes", "Bab Mansour", "Bab Mansour Gate", "Monuments", "باب المنصور", "Porte impériale achevée en 1732, ornée de colonnes de marbre réemployées et de panneaux de zellige vert et blanc.", "Imperial gateway completed in 1732, decorated with marble columns and intricate green-and-white zellige panels.", "بوابة إمبراطورية اكتمل بناؤها عام ١٧٣٢، تتزين بأعمدة رخامية ولوحات زليج خضراء وبيضاء دقيقة.", 0, 30],
  ["meknes", "Mausolée Moulay Ismaïl", "Mausoleum of Moulay Ismail", "Monuments", "ضريح مولاي إسماعيل", "Complexe funéraire du XVIIIe siècle dédié au sultan bâtisseur de Meknès, doté de cours calmes et de fontaines en zellige.", "18th-century mausoleum complex honoring the sultan who built Meknès, featuring quiet courtyards and zellige fountains.", "مجمع ضريح من القرن الثامن عشر مخصص للسلطان المولى إسماعيل، يضم أفنية هادئة ونوافير من الزليج.", 0, 60],
  ["meknes", "Musée Dar Jamai", "Dar Jamai Museum", "Museums", "متحف دار الجامعي", "Demeure bourgeoise de 1882 abritant des collections de céramiques, bijoux, tapis et boiseries traditionnelles du Moyen Atlas.", "1882 aristocratic residence housing collections of ceramics, jewelry, carpets, and traditional Middle Atlas woodwork.", "إقامة تاريخية من عام ١٨٨٢ تحتضن مجموعات من الخزف والحلي والسجاد والخشب التقليدي للأطلس المتوسط.", 20, 60],
  ["ouarzazate", "Aït Ben Haddou", "Aït Benhaddou", "Monuments", "آيت بن حدو", "Ksar fortifié en terre crue sur l'ancienne route caravanière entre le Sahara et Marrakech, classé au patrimoine mondial.", "Fortified earthen village along the historic caravan route between the Sahara and Marrakech, a UNESCO World Heritage site.", "قصر طيني محصن على طريق القوافل القديم بين الصحراء ومراكش، ومصنف ضمن التراث العالمي لليونسكو.", 20, 120],
  ["ouarzazate", "Kasbah Taourirt", "Taourirt Kasbah", "Monuments", "قصبة تاوريرت", "Citadelle en pisé du XIXe siècle au cœur de Ouarzazate, reconnaissable à ses tours crénelées et ses couloirs labyrinthiques.", "19th-century rammed-earth citadel in central Ouarzazate, recognizable by its crenellated towers and labyrinthine halls.", "قصبة من الطين المدكوك تعود للقرن التاسع عشر وسط ورزازات، تتميز بأبراجها المزخرفة وممراتها المتشابكة.", 20, 75],
  ["ouarzazate", "Musée du cinéma", "Cinema Museum", "Museums", "متحف السينما", "Espace exposant décors, costumes et accessoires issus des grands tournages internationaux réalisés dans la région.", "Museum displaying film sets, costumes, and props from international productions shot in the Ouarzazate region.", "متحف يعرض ديكورات وأزياء ومعدات تصوير من الأفلام العالمية التي صُوّرت في منطقة ورزازات.", 30, 60],
  ["agadir", "Souk El Had", "Souk El Had", "Food", "سوق الأحد", "Grand marché urbain ceint de remparts réunissant des milliers d'étals d'épices, d'huile d'argan, d'agrumes et d'artisanat.", "Large walled urban market gathering thousands of stalls selling spices, argan oil, citrus fruit, and local crafts.", "سوق حضري كبير محاط بأسوار يضم آلاف المتاجر لبيع التوابل وزيت الأركان والحوامض والصناعة التقليدية.", 0, 90],
  ["agadir", "Kasbah Agadir Oufella", "Agadir Oufella Kasbah", "Monuments", "قصبة أكادير أوفلا", "Site fortifié du XVIe siècle perché à 236 mètres au-dessus de l'océan, offrant un panorama complet sur la baie d'Agadir.", "16th-century hilltop fortress perched 236 meters above the ocean, offering a sweeping panorama of Agadir Bay.", "حصن تاريخي من القرن السادس عشر يرتفع ٢٣٦ مترًا فوق سطح البحر، ويوفر إطلالة بانورامية على خليج أكادير.", 0, 60],
  ["agadir", "Vallée des Oiseaux", "Valley of the Birds", "Activities", "وادي الطيور", "Parc urbain ombragé traversant le centre d'Agadir jusqu'au front de mer, peuplé d'oiseaux exotiques et d'essences locales.", "Shaded urban park running through central Agadir toward the seafront, home to exotic birds and local plant species.", "حديقة حضرية ظليلة تمتد وسط أكادير نحو الواجهة البحرية، وتضم طيورًا متنوعة ونباتات محلية.", 0, 45],
  ["marrakech", "Jemaa el-Fna", "Jemaa el-Fna", "Food", "جامع الفنا", "Place emblématique de Marrakech animée du matin à la nuit par conteurs, musiciens et stands de cuisine de rue.", "Iconic Marrakech square animated from morning until late night by storytellers, musicians, and open-air food stalls.", "ساحة مراكش الشهيرة التي تنبض بالحياة من الصباح حتى الليل بالحكواتيين والموسيقيين وأكشاك الطعام.", 50, 90],
  ["marrakech", "Musée Yves Saint Laurent", "Yves Saint Laurent Museum", "Museums", "متحف إيف سان لوران", "Bâtiment contemporain en brique de terre cuite consacré à l'œuvre du couturier et à son lien durable avec Marrakech.", "Contemporary terracotta-brick museum dedicated to the designer's work and his lasting connection to Marrakech.", "متحف معاصر من الآجر الطيني مخصص لأعمال المصمم إيف سان لوران وعلاقته الوثيقة بمدينة مراكش.", 140, 75],
  ["marrakech", "Palais El Badi", "El Badi Palace", "Monuments", "قصر البديع", "Vestiges monumentaux du palais construit à la fin du XVIe siècle par le sultan saadien Ahmed al-Mansour.", "Monumental ruins of the late-16th-century palace built by Saadian Sultan Ahmad al-Mansur.", "أطلال ضخمة لقصر بناه السلطان السعدي أحمد المنصور الذهبي أواخر القرن السادس عشر.", 70, 75],
  ["merzouga", "Dunes d'Erg Chebbi", "Erg Chebbi Dunes", "Activities", "كثبان عرق الشبي", "Immense massif de dunes ocre pouvant atteindre 150 mètres de haut à l'orée de Merzouga, idéal au lever et au coucher du soleil.", "Expansive desert erg rising up to 150 meters outside Merzouga, prized for sunrise and sunset walks across the sand.", "سلسلة ضخمة من الكثبان الرملية الذهبية يصل ارتفاعها إلى ١٥٠ مترًا عند تخوم مرزوكة، مثالية عند الشروق والغروب.", 0, 150],
  ["merzouga", "Village de Khamlia", "Khamlia Gnawa Village", "Neighborhoods", "قرية خملية", "Village saharien près de Merzouga reconnu pour ses ensembles de musique gnaoua, son accueil autour du thé et son mode de vie oasien.", "Saharan village near Merzouga celebrated for its Gnawa music ensembles, tea hospitality, and oasis traditions.", "قرية صحراوية قرب مرزوكة تشتهر بفرق موسيقى كناوة وكرم الضيافة بالشاي الصحراوي.", 0, 60],
  ["merzouga", "Lac Dayet Srji", "Dayet Srji Oasis Lake", "Activities", "بحيرة ضاية السرج", "Lac saisonnier bordant les dunes de Merzouga qui attire flamants roses et oiseaux migrateurs après les pluies.", "Seasonal desert lake beside Merzouga's dunes that draws flamingos and migratory birds after winter rains.", "بحيرة موسمية على أطراف كثبان مرزوكة تجذب طيور النحام الوردي والطيور المهاجرة بعد الأمطار.", 0, 60],
  ["dakhla", "Lagune de Dakhla", "Dakhla Lagoon", "Activities", "بحيرة الداخلة", "Plan d'eau protégé de 40 kilomètres bordé par le désert, spot mondial de kitesurf et de planche à voile.", "Sheltered 40-kilometer lagoon bordered by desert cliffs, recognized globally for kitesurfing and windsurfing.", "بحيرة محمية تمتد على طول ٤٠ كيلومترًا محاطة بالصحراء، وتُعد وجهة عالمية للتزلج الشراعي.", 0, 120],
  ["dakhla", "Île du Dragon", "Dragon Island", "Activities", "جزيرة التنين", "Îlot sableux accessible à pied à marée basse ou en bateau au milieu de la baie de Dakhla, offrant une vue panoramique sur la lagune.", "Sandy islet reachable by boat or at low tide in the middle of Dakhla Bay, offering sweeping views across the lagoon.", "جزيرة رملية وسط خليج الداخلة يمكن بلوغها بالقارب أو سيرًا عند الجزر، وتوفر إطلالة بانورامية على البحيرة.", 150, 120],
  ["dakhla", "La Dune Blanche", "White Dune of Dakhla", "Activities", "الكثيب الأبيض", "Grande dune de sable pâle plongeant directement dans les eaux turquoise de la lagune de Dakhla.", "Striking pale sand dune descending straight into the turquoise waters of Dakhla Lagoon.", "كثيب رملي أبيض مرتفع ينحدر مباشرة نحو المياه الفيروزية لبحيرة الداخلة.", 0, 90],
  ["tetouan", "Médina de Tétouan", "Medina of Tétouan", "Neighborhoods", "المدينة العتيقة لتطوان", "Médina blanche classée à l'UNESCO, structurée autour de sept portes historiques, d'échoppes d'artisans et de patios andalous.", "UNESCO-listed whitewashed medina structured around seven historic gates, artisan workshops, and Andalusian courtyards.", "مدينة عتيقة بيضاء مصنفة ضمن التراث العالمي، تمتد عبر سبعة أبواب تاريخية وأزقة حرفية وأفنية أندلسية.", 0, 90],
  ["tetouan", "Musée Archéologique", "Tétouan Archaeological Museum", "Museums", "المتحف الأثري بتطوان", "Musée présentant les mosaïques romaines de Lixus, amphores et collections préhistoriques du nord marocain.", "Museum showcasing Roman mosaics from Lixus, ancient amphorae, and prehistoric finds from northern Morocco.", "متحف يعرض فسيفساء ليكسوس الرومانية والجرار الأثرية ومقتنيات من تاريخ شمال المغرب.", 20, 60],
  ["tetouan", "Place El Feddan", "El Feddan Square", "Neighborhoods", "ساحة الفدان", "Vaste esplanade panoramique reliant la médina de Tétouan au Palais Royal avec vue sur les sommets du Rif.", "Broad panoramic terrace square linking Tétouan's medina to the Royal Palace overlooking the Rif peaks.", "ساحة بانورامية واسعة تربط المدينة العتيقة لتطوان بالقصر الملكي وتطل على قمم جبال الريف.", 0, 45],
  ["el-jadida", "Citerne Portugaise", "Portuguese Cistern", "Monuments", "المسقاة البرتغالية", "Salle voûtée du XVIe siècle soutenue par vingt-cinq piliers dont le miroir d'eau reflète la lumière zénithale.", "16th-century vaulted chamber supported by twenty-five stone pillars whose shallow water reflects overhead light.", "قاعة مقببة من القرن السادس عشر تستند إلى خمسة وعشرين عمودًا وتعكس مياهها الضوء الساقط من السقف.", 70, 45],
  ["el-jadida", "Cité Portugaise de Mazagan", "Mazagan Citadel & Ramparts", "Neighborhoods", "الحي البرتغالي مازاغان", "Quartier fortifié classé à l'UNESCO où bastions atlantiques, églises anciennes et ruelles paisibles se côtoient.", "UNESCO-listed fortified quarter pairing Atlantic bastions and stone ramparts with quiet residential lanes.", "حي تاريخي محصن مصنف ضمن التراث العالمي يجمع بين الأبراج المطلة على الأطلسي والأزقة الهادئة.", 0, 75],
  ["el-jadida", "Phare de Sidi Bouafi", "Sidi Bouafi Lighthouse", "Monuments", "منارة سيدي بوافي", "Phare maritime érigé au début du XXe siècle sur la côte d'El Jadida, veillant sur l'entrée du port et les falaises.", "Early 20th-century coastal lighthouse rising above El Jadida's shoreline and harbor entrance.", "منارة بحرية شُيدت مطلع القرن العشرين على ساحل الجديدة وتطل على مدخل الميناء.", 0, 45],
  ["ifrane", "Lion d'Ifrane", "Lion of Ifrane", "Monuments", "أسد إفران", "Sculpture emblématique taillée dans la pierre en hommage au lion de l'Atlas, au centre des jardins d'Ifrane.", "Iconic stone sculpture carved in tribute to the extinct Atlas lion at the heart of Ifrane's gardens.", "تمثال حجري شهير نُحت تكريمًا لأسد الأطلس في قلب حدائق مدينة إفران.", 0, 30],
  ["ifrane", "Forêt de cèdres d'Azrou", "Azrou Cedar Forest", "Activities", "غابة أرز أزرو", "Vaste cédraie millénaire du Moyen Atlas où vivent les macaques de Barbarie parmi les cèdres centenaires.", "Ancient Middle Atlas cedar forest famous for century-old trees and wild Barbary macaques.", "غابة أرز عريقة في الأطلس المتوسط تشتهر بأشجارها المعمرة وبقردة المكاك البربري.", 0, 90],
  ["ifrane", "Sources d'Ain Vittel", "Ain Vittel Springs", "Activities", "شلالات عين فيتال", "Sentier ombragé longeant des cascades fraîches, ruisseaux et sous-bois à la lisière d'Ifrane.", "Shaded valley trail following cool mountain waterfalls, clear streams, and woodland clearings outside Ifrane.", "مسار طبيعي ظليل يمتد بمحاذاة الشلالات العذبة والجداول المائية على أطراف إفران.", 0, 60],
  ["chefchaouen", "Cascade de Ras El Maa", "Ras El Maa Waterfall", "Activities", "شلال رأس الماء", "Source de montagne à la sortie est de Chefchaouen où les cascades rafraîchissent lavoirs traditionnels et terrasses.", "Mountain spring at Chefchaouen's eastern gate where cool cascades flow past stone wash houses and shaded cafés.", "منبع مائي جبلي عند المدخل الشرقي لشفشاون تتدفق فيه الشلالات قرب المغاسل التقليدية والمقاهي.", 0, 45],
  ["casablanca", "Quartier des Habous", "Habous Quarter", "Neighborhoods", "حي الأحباس", "Nouvelle médina conçue dans les années 1920 autour d'arcades en pierre, librairies, pâtisseries et la Mahkama du Pacha.", "1920s planned medina known for stone arcades, traditional bakeries, bookshops, and the ornate Mahkama du Pacha.", "مدينة عتيقة حديثة أُنشئت في عشرينيات القرن الماضي بأقواسها الحجرية ومكتباتها ومبنى محكمة الباشا.", 0, 75],
  ["rabat", "Nécropole du Chellah", "Chellah Necropolis", "Monuments", "موقع شالة الأثري", "Site archéologique réunissant vestiges romains de Sala Colonia, tombeaux mérinides et jardins peuplés de cigognes.", "Archaeological site uniting Roman ruins of Sala Colonia, Marinid tombs, and stork-inhabited gardens.", "موقع أثري يجمع بين أطلال سالا كولونيا الرومانية والأضرحة المرينية والحدائق التي تسكنها طيور اللقلق.", 70, 75],
  ["meknes", "Site antique de Volubilis", "Volubilis Roman Ruins", "Monuments", "الموقع الأثري وليلي", "Ancienne cité romaine classée à l'UNESCO près de Meknès, réputée pour son arc de triomphe et ses mosaïques conservées.", "UNESCO-listed Roman city near Meknès noted for its triumphal arch, basilica ruins, and preserved floor mosaics.", "مدينة رومانية قديمة مصنفة ضمن التراث العالمي قرب مكناس، تشتهر بقوس النصر ولوحات الفسيفساء.", 70, 120],
  ["tangier", "Grottes d'Hercule", "Hercules Caves", "Activities", "مغارة هرقل", "Cavité calcaire ouverte sur l'océan Atlantique au cap Spartel, célèbre pour sa fenêtre naturelle découpée sur la mer.", "Limestone sea cave at Cape Spartel famous for its natural rock opening overlooking the Atlantic Ocean.", "مغارة طبيعية مطلة على المحيط الأطلسي عند رأس سبارتيل، تشتهر بفتحتها الصخرية المطلة على البحر.", 60, 60],
  ["tiznit", "Plage d'Aglou", "Aglou Beach", "Activities", "شاطئ أكلو", "Grande plage atlantique à quinze kilomètres de Tiznit, connue pour ses falaises sculptées, ses barques et son front de mer paisible.", "Expansive Atlantic beach fifteen kilometers from Tiznit, known for dramatic coastal cliffs, fishing boats, and quiet promenades.", "شاطئ أطلسي واسع يبعد خمسة عشر كيلومترًا عن تيزنيت، يشتهر بجروفه الصخرية وقوارب الصيد وكورنيشه الهادئ.", 0, 120],
  ["tiznit", "Remparts & Médina de Tiznit", "Tiznit Ramparts & Medina", "Neighborhoods", "أسوار والمدينة العتيقة لتيزنيت", "Enceinte en pisé rouge percée de portes monumentales entourant les ruelles anciennes et placettes du vieux Tiznit.", "Red-earth ramparts punctuated by historic gates framing the quiet alleys and squares of old Tiznit.", "أسوار طينية حمراء تتخللها أبواب تاريخية تحيط بأزقة وساحات المدينة العتيقة بتيزنيت.", 0, 75],
  ["tiznit", "Place El Mechouar", "El Mechouar Square", "Neighborhoods", "ساحة المشور بتيزنيت", "Grande esplanade au cœur de Tiznit bordée d'arcades, de jardins ombragés et de terrasses de thé.", "Central plaza in Tiznit bordered by traditional arcades, palm gardens, and sunlit tea cafés.", "الساحة الرئيسية في قلب تيزنيت، تحيط بها الأقواس والحدائق الظليلة ومقاهي الشاي.", 0, 45],
  ["tiznit", "Souk de l'Argent", "Silver Artisans Souk", "Neighborhoods", "سوق الفضة بتيزنيت", "Marché couvert renommé pour le travail traditionnel des bijoux amazighs en argent filigrané et émaillé.", "Covered craft market renowned for traditional Amazigh silverwork, filigree bracelets, and fibulae.", "سوق تقليدي مشهور بصياغة الحلي الأمازيغية الفضية والنقوش الدقيقة.", 0, 60],
  ["al-hoceima", "Plage Quemado", "Quemado Beach", "Activities", "شاطئ كيمادو", "Anse de sable doré abritée par les falaises d'Al Hoceïma face à une eau claire et calme de la Méditerranée.", "Sheltered golden-sand cove beneath Al Hoceïma's dramatic cliffs overlooking clear Mediterranean waters.", "خليج رملي ذهبي محمي بمنحدرات الحسيمة يطل على مياه البحر الأبيض المتوسط الصافية.", 0, 120],
  ["al-hoceima", "Parc National d'Al Hoceïma", "Al Hoceïma National Park", "Activities", "المنتزه الوطني للحسيمة", "Réserve côtière et marine protégeant criques sauvages, sentiers rifains et falaises plongeant dans la mer.", "Coastal and marine reserve protecting rugged Rif headlands, hiking trails, and secluded coves.", "محمية ساحلية وبحرية تحفظ الخلجان البرية والمسارات الجبلية بالريف.", 0, 150],
  ["al-hoceima", "Baie de Cala Iris", "Cala Iris Bay", "Activities", "خليج كالا إيريس", "Baie méditerranéenne paisible ponctuée d'îlots rocheux et de barques colorées à l'ouest d'Al Hoceïma.", "Tranquil Mediterranean bay dotted with rocky islets and colorful fishing boats west of Al Hoceïma.", "خليج متوسطي هادئ تتناثر فيه الجزر الصخرية وقوارب الصيد غرب الحسيمة.", 0, 90],
  ["taroudant", "Remparts de Taroudant", "Taroudant Ramparts", "Monuments", "أسوار تارودانت", "Murailles saadiennes du XVIe siècle flanquées de bastions crénelés ceinturant entièrement la médina.", "16th-century Saadian rammed-earth city walls reinforced by crenellated bastions circling the entire medina.", "أسوار سعدية من القرن السادس عشر مدعمة بأبراج دفاعية تحيط بالمدينة العتيقة كاملة.", 0, 60],
  ["taroudant", "Place Assarag & Souks", "Assarag Square & Souks", "Food", "ساحة أسراك والأسواق", "Carrefour vivant de Taroudant où l'on découvre épices du Souss, babouches, huile d'argan et spécialités locales.", "Lively heart of Taroudant where visitors browse Souss spices, leatherwork, argan oil, and local street food.", "القلب النابض لتارودانت حيث تتنوع متاجر التوابل والجلد وزيت الأركان والمأكولات المحلية.", 40, 75],
  ["taroudant", "Oasis de Tiout", "Tiout Oasis & Kasbah", "Activities", "واحة وقصبة تيوت", "Palmeraie verdoyante irriguée par d'anciens canaux au pied de l'Anti-Atlas, dominée par sa kasbah perchée.", "Lush date-palm oasis fed by traditional irrigation channels at the foot of the Anti-Atlas beneath a hilltop kasbah.", "واحة نخيل خضراء ترويها السواقي التقليدية عند سفح الأطلس الصغير وتطل عليها قصبة مرتفعة.", 20, 120],
  ["asilah", "Médina & Fresques d'Asilah", "Asilah Medina & Murals", "Neighborhoods", "المدينة العتيقة وجداريات أصيلة", "Ruelles blanches aux volets bleus et verts ornées chaque été de grandes peintures murales d'artistes internationaux.", "Whitewashed lanes with blue and green shutters painted each summer with vivid murals by international artists.", "أزقة بيضاء بنوافذ زرقاء وخضراء تتزين كل صيف بجداريات فنية عالمية.", 0, 90],
  ["asilah", "Borj Al-Kamra & Remparts", "Al-Kamra Tower & Sea Walls", "Monuments", "برج الكمرة وأسوار أصيلة", "Bastion portugais face à l'océan Atlantique offrant une promenade panoramique sur les vagues et le coucher du soleil.", "Portuguese coastal tower overlooking the Atlantic waves with a sweeping sunset promenade along the sea walls.", "برج برتغالي يطل على المحيط الأطلسي ويوفر ممشى بانوراميًا رائعًا عند غروب الشمس.", 0, 60],
  ["asilah", "Plage de Rmilat (Grottes)", "Asilah Caves Beach", "Activities", "شاطئ المغارات بأصيلة", "Vaste plage sauvage au sud d'Asilah bordée de falaises sculptées par la marée et accessibles à pied.", "Sweeping wild beach south of Asilah framed by tide-carved rock cliffs and coastal trails.", "شاطئ طبيعي واسع جنوب أصيلة تحيط به الجروف الصخرية المنحوتة بالأمواج.", 0, 90],
  ["oujda", "Médina & Bab Sidi Abdelwahab", "Oujda Medina & Bab Sidi Abdelwahab", "Neighborhoods", "المدينة العتيقة وباب سيدي عبد الوهاب", "Cœur historique millénaire d'Oujda franchi par sa porte emblématique menant aux souks couverts.", "Thousand-year-old medina of Oujda entered through its signature gateway opening onto bustling covered souks.", "القلب التاريخي العريق لوجدة وتُدخله عبر بابه الشهير المؤدي إلى الأسواق التقليدية.", 0, 75],
  ["oujda", "Parc Lalla Meriem & Dar Sebti", "Lalla Meriem Park & Dar Sebti", "Museums", "منتزه للا مريم ودار السبتي", "Grand parc arboré au centre d'Oujda jouxtant le palais Dar Sebti, haut lieu de la musique gharnati.", "Leafy central city park in Oujda adjoining the Dar Sebti palace cultural center, home to Andalusian Gharnati heritage.", "منتزه حضري واسع وسط وجدة يجاور قصر دار السبتي المخصص للتراث الأندلسي والغرناطي.", 0, 60],
  ["oujda", "Gorges de Zegzel", "Zegzel Gorges", "Activities", "مضائق زكزل", "Vallée verdoyante des monts des Béni Snassen réputée pour ses vergers de néfliers, ruisseaux et la grotte du Chameau.", "Lush mountain valley in the Béni Snassen range known for loquat orchards, clear streams, and Camel Cave.", "وادي أخضر في جبال بني يزناسن يشتهر ببساتينه وجداوله المائية ومغارة الجمل.", 0, 120],
  ["ouarzazate", "Gorges du Todra", "Todra Gorges", "Activities", "مضائق تودغى", "Canyon spectaculaire aux parois calcaires hautes de 300 mètres traversé par une rivière cristalline dans la région de Tinghir.", "Dramatic limestone canyon with 300-meter vertical walls carved by a crystal-clear river near Tinghir.", "مضيق صخري مهيب يصل ارتفاع جدرانه إلى ٣٠٠ متر يشقه نهر صافٍ بمنطقة تنغير.", 0, 120],
  ["ouarzazate", "Vallée du Dadès", "Dadès Valley & Gorges", "Activities", "وادي ومضائق دادس", "Route panoramique serpentant entre falaises rouges, kasbahs en pisé et la vallée des roses de Kelaat M'Gouna.", "Scenic highland road winding past crimson rock formations, earthen kasbahs, and the rose-growing valley of Kelaat M'Gouna.", "طريق جبلي بانورامي يمتد بين الصخور الحمراء والقصبات الطينية ووادي الورود بقلعة مكونة.", 0, 150],
  ["marrakech", "Tombeaux Saadiens", "Saadian Tombs", "Monuments", "قبور السعديين", "Nécropole royale du XVIe siècle ornée de colonnes de marbre de Carrare, d'arcades en stuc et de coupoles dorées.", "16th-century royal necropolis adorned with Carrara marble columns, carved stucco arches, and gilded cedar domes.", "ضريح ملكي من القرن السادس عشر يزدان بأعمدة رخام كرارا وأقواس الجبس المنحوت والقباب المذهبة.", 70, 60],
  ["fes", "Jardin Jnan Sbil", "Jnan Sbil Gardens", "Activities", "حدائق جنان السبيل", "Jardin historique du XVIIIe siècle reliant Fès el-Bali à Fès el-Jdid entre bassins, bambouseraies et noria.", "18th-century historic garden linking Fès el-Bali and Fès el-Jdid with tranquil fountains, bamboo groves, and waterwheels.", "حديقة تاريخية من القرن الثامن عشر تربط فاس البالي بفاس الجديد بين النافورات وأشجار الخيزران والناعورة.", 0, 60],
]

const coords: [number, number][] = [
  [31.641, -8.003], [31.621, -7.986], [31.630, -7.990],
  [34.064, -4.973], [34.065, -4.999], [34.055, -4.978],
  [35.168, -5.263], [35.170, -5.269],
  [33.608, -7.632], [33.588, -7.624],
  [34.032, -6.836], [34.024, -6.822],
  [31.513, -9.770], [31.510, -9.766], [31.512, -9.761],
  [35.7889, -5.9240], [35.787, -5.811], [35.778, -5.811],
  [33.895, -5.554], [33.883, -5.560], [33.893, -5.545],
  [31.0472, -7.1297], [30.919, -6.901], [30.925, -6.912],
  [30.421, -9.598], [30.427, -9.589], [30.416, -9.598],
  [31.625, -7.989], [31.641, -8.002], [31.620, -7.992],
  [31.1494, -3.9700], [31.0289, -4.0069], [31.0894, -4.0419],
  [23.7900, -15.8600], [23.7330, -15.9080], [23.8165, -15.8875],
  [35.5714, -5.3622], [35.5738, -5.3688], [35.5707, -5.3662],
  [33.2557, -8.5023], [33.2568, -8.5015], [33.2502, -8.5169],
  [33.5262, -5.1112], [33.4184, -5.1801], [33.5416, -5.1137],
  [35.1699, -5.2573], [33.5784, -7.6064], [34.0068, -6.8203],
  [34.0734, -5.5544], [35.7603, -5.9390],
  [29.8058, -9.8253], [29.6974, -9.7316], [29.6989, -9.7339], [29.6982, -9.7327],
  [35.2469, -3.9278], [35.2083, -4.0833], [35.1460, -4.3640],
  [30.4712, -8.8768], [30.4701, -8.8780], [30.3886, -8.7014],
  [35.4658, -6.0365], [35.4666, -6.0383], [35.4240, -6.0530],
  [34.6820, -1.9120], [34.6805, -1.9035], [34.8325, -2.3520],
  [31.5880, -5.5960], [31.5290, -5.9220], [31.6177, -7.9888], [34.0603, -4.9873],
]

export const places: Place[] = titles.map(([cityId, title, enTitle, category, arName, fr, en, ar, price, duration], i) => {
  const city = cities.find((c) => c.id === cityId) || cities[0]
  const [lat, lng] = coords[i]
  return {
    id: `place-${i + 1}`,
    city: city.id,
    category,
    name: { fr: title, en: enTitle, ar: arName },
    description: { fr, en, ar },
    lat,
    lng,
    price,
    duration,
    hours: i % 4 === 0 ? "09:00–18:00" : "10:00–19:00",
    popularity: i < 30 ? 96 - i * 2 : Math.max(24, 90 - Math.floor((i - 30) * 1.5)),
    images: [`/images/places/place-${i + 1}-a.webp`, `/images/places/place-${i + 1}-b.webp`],
    imageAlts: [
      { fr: `${title} — vue principale`, en: `${enTitle} — main view`, ar: `${arName} — المنظر الرئيسي` },
      { fr: `${title} — détail du site`, en: `${enTitle} — site detail`, ar: `${arName} — تفاصيل الموقع` },
    ],
  }
})

export async function getCities() { return cities }
export function normalizeSearchText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").toLocaleLowerCase()
}
export async function getPlaces(filters: { city?: string; category?: string; query?: string; budget?: number } = {}) {
  const tokens = normalizeSearchText(filters.query || "").split(/\s+/).filter(Boolean)
  return places.filter((p) => {
    const city = cities.find((c) => c.id === p.city)
    const searchable = normalizeSearchText(`${Object.values(p.name).join(" ")} ${Object.values(p.description).join(" ")} ${city?.name || ""} ${city?.arabic || ""} ${p.category}`)
    return (!filters.city || p.city === filters.city) && (!filters.category || p.category === filters.category) && (filters.budget === undefined || p.price <= filters.budget) && tokens.every((token) => searchable.includes(token))
  })
}
export async function getPlace(id: string) { return places.find((p) => p.id === id) }
export const categories: Category[] = ["Monuments", "Museums", "Neighborhoods", "Activities", "Food"]
export const photo = (p: Place) => p.images[0]
export const cityById = (id: string) => cities.find((c) => c.id === id)
