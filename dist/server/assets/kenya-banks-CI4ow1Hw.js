//#region src/lib/news/kenya-banks.ts
/**
* Banks licensed / commonly used for payouts in Kenya.
* Users pick a preferred bank when payout method is bank.
*/
var KENYA_BANKS = [
	{
		code: "KCB",
		name: "KCB Bank Kenya"
	},
	{
		code: "EQTY",
		name: "Equity Bank Kenya"
	},
	{
		code: "COOP",
		name: "Co-operative Bank of Kenya"
	},
	{
		code: "ABSA",
		name: "Absa Bank Kenya"
	},
	{
		code: "NCBA",
		name: "NCBA Bank Kenya"
	},
	{
		code: "SBKE",
		name: "Stanbic Bank Kenya"
	},
	{
		code: "SCBL",
		name: "Standard Chartered Bank Kenya"
	},
	{
		code: "DTKE",
		name: "Diamond Trust Bank Kenya"
	},
	{
		code: "IMBL",
		name: "I&M Bank Kenya"
	},
	{
		code: "HFCK",
		name: "HF Group (Housing Finance)"
	},
	{
		code: "FAMILY",
		name: "Family Bank"
	},
	{
		code: "PRIME",
		name: "Prime Bank"
	},
	{
		code: "GTBANK",
		name: "Guaranty Trust Bank (GTBank) Kenya"
	},
	{
		code: "CBA",
		name: "Commercial Bank of Africa (NCBA legacy)"
	},
	{
		code: "SIDIAN",
		name: "Sidian Bank"
	},
	{
		code: "VICTORIA",
		name: "Victoria Commercial Bank"
	},
	{
		code: "CITIBANK",
		name: "Citibank Kenya"
	},
	{
		code: "BOA",
		name: "Bank of Africa Kenya"
	},
	{
		code: "PARAMOUNT",
		name: "Paramount Bank"
	},
	{
		code: "MIDDLE",
		name: "Middle East Bank Kenya"
	},
	{
		code: "GUARDIAN",
		name: "Guardian Bank"
	},
	{
		code: "DIB",
		name: "Dubai Islamic Bank Kenya"
	},
	{
		code: "GULF",
		name: "Gulf African Bank"
	},
	{
		code: "UBA",
		name: "United Bank for Africa Kenya"
	},
	{
		code: "ACCESS",
		name: "Access Bank Kenya"
	},
	{
		code: "MAYFAIR",
		name: "Mayfair Bank"
	},
	{
		code: "SBM",
		name: "SBM Bank Kenya"
	},
	{
		code: "CONSOLIDATED",
		name: "Consolidated Bank of Kenya"
	},
	{
		code: "DEVELOPMENT",
		name: "Development Bank of Kenya"
	},
	{
		code: "POSTBANK",
		name: "Kenya Post Office Savings Bank (Postbank)"
	},
	{
		code: "OTHER",
		name: "Other bank (specify in branch notes)"
	}
];
/** Common international banks for non-KE bank payouts (short list). */
var INTERNATIONAL_BANKS = [
	{
		code: "CHASE",
		name: "JPMorgan Chase"
	},
	{
		code: "BOA_US",
		name: "Bank of America"
	},
	{
		code: "WELLS",
		name: "Wells Fargo"
	},
	{
		code: "CITI",
		name: "Citibank"
	},
	{
		code: "HSBC",
		name: "HSBC"
	},
	{
		code: "BARCLAYS",
		name: "Barclays"
	},
	{
		code: "SANTANDER",
		name: "Santander"
	},
	{
		code: "DEUTSCHE",
		name: "Deutsche Bank"
	},
	{
		code: "UBS",
		name: "UBS"
	},
	{
		code: "OTHER",
		name: "Other bank"
	}
];
function banksForCountry(countryCode) {
	if (String(countryCode || "KE").toUpperCase().slice(0, 2) === "KE") return KENYA_BANKS;
	return INTERNATIONAL_BANKS;
}
//#endregion
export { banksForCountry };

//# sourceMappingURL=kenya-banks-CI4ow1Hw.js.map