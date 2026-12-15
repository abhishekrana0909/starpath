// Indian numerology: Mulank, Bhagyank and Chaldean name number.
const CH = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };
const sumDigits = (n) => String(n).split('').reduce((s, c) => s + (+c || 0), 0);
export const reduce = (n) => { while (n > 9) n = sumDigits(n); return n; };

export function numbers(name, y, m, d) {
  const mulank = reduce(d);
  const bhag = reduce(sumDigits(d) + sumDigits(m) + sumDigits(y));
  const letters = String(name || '').toUpperCase().replace(/[^A-Z]/g, '');
  let total = 0; for (const c of letters) total += CH[c] || 0;
  return { mulank, bhag, nameTotal: letters ? total : 0, nameNum: letters ? reduce(total) : 0, hasName: !!letters };
}

export const PLANET_OF = { 1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Rahu', 5: 'Mercury', 6: 'Venus', 7: 'Ketu', 8: 'Saturn', 9: 'Mars' };
export const FRIENDLY = { 1: [1, 2, 3, 9], 2: [1, 2, 3, 5], 3: [1, 2, 3, 9], 4: [1, 5, 6, 7], 5: [1, 2, 5, 6], 6: [4, 5, 6, 8], 7: [1, 4, 5, 7], 8: [4, 5, 6, 8], 9: [1, 2, 3, 9] };
export const TRAITS = {
  1: [['Leader, independent, confident, original', 'Can be stubborn or dominating'], ['नेतृत्वकर्ता, स्वतंत्र, आत्मविश्वासी, मौलिक', 'ज़िद्दी या हावी हो सकते हैं']],
  2: [['Gentle, sensitive, diplomatic, caring', 'Can be moody or over-dependent'], ['कोमल, संवेदनशील, कूटनीतिज्ञ, देखभाल करने वाले', 'मूडी या निर्भर हो सकते हैं']],
  3: [['Wise, creative, optimistic, good teacher', 'Can be proud or scattered'], ['ज्ञानी, रचनात्मक, आशावादी, अच्छे शिक्षक', 'अभिमानी या बिखरे हुए हो सकते हैं']],
  4: [['Practical, hard-working, unconventional', 'Can be rigid or restless'], ['व्यावहारिक, मेहनती, अलग सोच वाले', 'कठोर या बेचैन हो सकते हैं']],
  5: [['Quick mind, great communicator, adaptable', 'Can be restless or nervous'], ['तेज़ दिमाग़, बढ़िया संवादक, अनुकूल', 'बेचैन या घबराने वाले हो सकते हैं']],
  6: [['Loving, artistic, family-minded, charming', 'Can be indulgent or possessive'], ['प्रेमी, कलाप्रेमी, परिवार को चाहने वाले, आकर्षक', 'भोग-विलासी या अधिकार जताने वाले हो सकते हैं']],
  7: [['Thoughtful, spiritual, research-minded', 'Can be aloof or over-sensitive'], ['विचारशील, आध्यात्मिक, शोधी', 'अलग-थलग या अति संवेदनशील हो सकते हैं']],
  8: [['Disciplined, ambitious, patient, strong will', 'Can be serious or workaholic'], ['अनुशासित, महत्वाकांक्षी, धैर्यवान, दृढ़ इच्छाशक्ति', 'गंभीर या काम में डूबे हो सकते हैं']],
  9: [['Brave, energetic, generous, a fighter', 'Can be hot-tempered or impatient'], ['साहसी, ऊर्जावान, उदार, योद्धा', 'गुस्सैल या अधीर हो सकते हैं']],
};
