/**
 * عناصر العالم: كل ما يمكن التقاطه وتفحّصه.
 * كل وصف مكتوب ليقول شيئاً، لا ليملأ فراغاً.
 */
export type ItemCategory = 'tool' | 'document' | 'evidence';
export type ItemModel = 'paper' | 'photo' | 'watch' | 'key' | 'letter' | 'knife' | 'envelope';

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  /** وصف التفحّص — يظهر والشيء أمام الكاميرا */
  description: string;
  /** سطر قصير تحت الاسم */
  hint?: string;
  model: ItemModel;
  /** لون تقريبي في الحقيبة */
  tone: string;
}

export const ITEMS: Record<string, ItemDef> = {
  'paper-note': {
    id: 'paper-note',
    name: 'قصاصة ورق',
    category: 'document',
    model: 'paper',
    tone: '#cfc3a6',
    hint: 'قائمة مشتريات، وفي آخرها سطر آخر.',
    description:
      'قائمة مشتريات بخط يد كبير: خبز، حليب، شمعة، بنزين. ثم سطر مكتوب بقلم مختلف، أرقّ وأسرع: «لا تفتح الباب اللي تحت». وفي الزاوية، باهت لدرجة تكاد لا تُقرأ: «الساعة وقفت قبل الفجر».',
  },
  'photo-family': {
    id: 'photo-family',
    name: 'صورة عائلية',
    category: 'evidence',
    model: 'photo',
    tone: '#6b5a44',
    hint: 'أربعة أشخاص، ووجه مشطوب.',
    description:
      'أربعة أشخاص أمام هذا البيت. الوجه الرابع مشطوب بمقص، بخطوط متكررة، كأن أحداً فعلها أكثر من مرة. على ظهر الصورة بقلم أزرق باهت: «3:07 — الليلة اللي رحلت فيها». نفس توقيت الساعة.',
  },
  'photo-whole': {
    id: 'photo-whole',
    name: 'صورة كاملة',
    category: 'evidence',
    model: 'photo',
    tone: '#7a6650',
    hint: 'الوجه الرابع لم يُشطب هنا.',
    description:
      'صورة العائلة نفسها، لكنها كاملة. الوجه الرابع ليس مشطوباً — هو أنت، واقفاً جانب الباب، والرابع الذي حسبته أباك يقف خلفك واضعاً يده على كتفك. على ظهرها: «ما حدّك تحكي معي. بس أنا كنت سامعك».',
  },
  'watch-broken': {
    id: 'watch-broken',
    name: 'ساعة يد مكسورة',
    category: 'evidence',
    model: 'watch',
    tone: '#8a7034',
    hint: 'زجاجها مشقوق، وعقاربها واقفة.',
    description:
      'ساعة يد رجالية، الزجاج مشقوق من جهة واحدة. العقارب واقفة على 3:07 — نفس الثانية، نفس الساعة. على ظهرها محفور بحرف صغير: «س.ل». سليم لابابيدي. هذه ليست ساعة الحائط. هذه ساعته هو، التي كانت على معصمه.',
  },
  'key-small': {
    id: 'key-small',
    name: 'مفتاح صغير',
    category: 'tool',
    model: 'key',
    tone: '#b08d4f',
    hint: 'مفتاح نحاسي لسلسلة صندوق.',
    description:
      'مفتاح نحاسي صغير، ثقيل أكثر مما يبدو. على حلقة المفتاح خيط أحمر مربوط بعناية، معقود مرتين — عقدة شخص كان يخشى أن يضيع.',
  },
  'letter-seven': {
    id: 'letter-seven',
    name: 'الرسالة السابعة',
    category: 'document',
    model: 'letter',
    tone: '#d6c9ab',
    hint: 'مطوية ثلاث مرات، ولم تُفتح.',
    description:
      'ورقة مطوية ثلاث مرات، لم تُفتح من قبل. «آدم. ما بعرف إذا رح تقرا هاد الشي يوماً. أنا ما عرفت أحكي معك وأنا حي، فقلت يمكن الورق يعرف. البيت صار كبير بلاك. الغرفة اللي تحت — أنا بنيتها إلك، مش عليك. كل شي إلك فيها محفوظ متل ما تركتو. إذا رجعت، الباب ما بيقفل عليك.»',
  },
};

export const INVENTORY_ORDER = [
  'paper-note',
  'photo-family',
  'photo-whole',
  'watch-broken',
  'key-small',
  'letter-seven',
  'knife-kitchen',
  'note-drawer',
  'key-basement',
  'letter-a',
  'letter-b',
  'letter-c',
];

export const ITEMS_EXTRA: Record<string, ItemDef> = {
  'knife-kitchen': {
    id: 'knife-kitchen',
    name: 'سكين مطبخ',
    category: 'tool',
    model: 'knife',
    tone: '#9aa0a6',
    hint: 'نصل رفيع، مقبض خشب.',
    description:
      'سكين مطبخ قديم، النصل رفيع من كثرة السنّ. مقبضه خشب متشقق، وفيه أثر إبهام محفور في مكان واحد — شخص كان يستعمله كثيراً، بنفس الطريقة، لسنوات.',
  },
  'note-drawer': {
    id: 'note-drawer',
    name: 'ورقة من الدرج',
    category: 'document',
    model: 'paper',
    tone: '#d6c9ab',
    hint: 'مكتوبة بخط كبير، ومبلّلة من طرف.',
    description:
      'ورقة صغيرة، طرفها مبلّل ثم جفّ. «مفتاح الباب اللي عالدرج صار عندي. إذا رجعت وما لقيتني، نزّل وحدك. الكهربا تحت مقطوعة من سنين — خود الشمعة من الدرج.» وتحتها رقم بخط مختلف: 307.',
  },
  'key-basement': {
    id: 'key-basement',
    name: 'مفتاح الباب السفلي',
    category: 'tool',
    model: 'key',
    tone: '#8a7034',
    hint: 'ثقيل، وصدأ على أسنانه.',
    description:
      'مفتاح كبير، أثقل من المفاتيح العادية. الصدأ على أسنانه يعني أنه لم يُستعمل من زمان طويل — أو أنه استُعمل كل يوم ولم يُنظَّف أبداً.',
  },
  'letter-a': {
    id: 'letter-a',
    name: 'رسالة — 12 آذار 1998',
    category: 'document',
    model: 'envelope',
    tone: '#cbb894',
    hint: 'ختم بريد قديم جداً.',
    description:
      'ختم البريد: 12 آذار 1998. «آدم. ما رح أحكي كتير. البيت صار ساكت من يوم ما رحت. أمك بتسأل عنك وأنا بقول لها إنك بخير، وأنا ما بعرف إذا إنت بخير. إذا بدك ترجع، الباب مفتوح.»',
  },
  'letter-b': {
    id: 'letter-b',
    name: 'رسالة — 3 تشرين الأول 2004',
    category: 'document',
    model: 'envelope',
    tone: '#c3b18d',
    hint: 'ختم متأخر بست سنوات.',
    description:
      'ختم البريد: 3 تشرين الأول 2004. «سمعت إنك عم تشتغل بدمشق. انا ما بدي أوصلك، بس بدي إياك تعرف إني بعرف. ركّبت باب للغرفة اللي تحت، وخليت فيها كل شي إلك. الغرفة صارت سر، متل ما إنت صرت سر.»',
  },
  'letter-c': {
    id: 'letter-c',
    name: 'رسالة — 7 حزيران 2011',
    category: 'document',
    model: 'envelope',
    tone: '#bcab86',
    hint: 'الختم الأخير، والخط متعب.',
    description:
      'ختم البريد: 7 حزيران 2011. الخط تغيّر، صار أبطأ وأصغر. «آدم. صرت أنسى الأسماء، بس اسمك لسا. إذا وصلتك هاي، ما تظن إني زعلان. أنا بس كنت خايف أرجع أفتح الباب اللي سكّرته بيدي.»',
  },
};

Object.assign(ITEMS, ITEMS_EXTRA);

/** الرسائل الثلاث مرتّبة حسب تاريخ الختم (الأقدم أولاً) */
export const LETTER_ORDER = ['letter-a', 'letter-b', 'letter-c'];

/** رمز الصندوق: 3:07 — من الساعة المتوقفة، مؤكَّد بوصف الساعة اليدوية */
export const BOX_CODE = '307';
