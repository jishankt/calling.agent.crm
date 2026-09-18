export function numberToWords(num) {
  if (num === 0 || !num) return "Zero";

  const a = [
    '', 'One', 'Two', 'Three', 'Four',
    'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen',
    'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const b = [
    '', '', 'Twenty', 'Thirty', 'Forty',
    'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
  ];

  const inWords = (n) => {
    if (n < 20) return a[n];
    const digit = n % 10;
    if (n < 100) return b[Math.floor(n / 10)] + (digit ? " " + a[digit] : "");
    if (n < 1000) return a[Math.floor(n / 100)] + " Hundred" + (n % 100 === 0 ? "" : " " + inWords(n % 100));
    if (n < 100000) return inWords(Math.floor(n / 1000)) + " Thousand" + (n % 1000 === 0 ? "" : " " + inWords(n % 1000));
    if (n < 10000000) return inWords(Math.floor(n / 100000)) + " Lakh" + (n % 100000 === 0 ? "" : " " + inWords(n % 100000));
    return inWords(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 === 0 ? "" : " " + inWords(n % 10000000));
  };

  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);

  let result = inWords(integerPart);

  if (decimalPart > 0) {
    result += " and " + inWords(decimalPart) + " Cents";
  }

  return result.trim();
}
