# Paisa Paudha
## Start here
Extract the entire ZIP before opening the top-level index.html. It opens public/index.html. Keep all folders together. For Vercel use the repository root with public as output directory. Replace any older site files instead of mixing releases. The source/redesign folder is for editing only. After editing public/style.css rerun python -X utf8 source/generate.py to refresh embedded backup styles.


A bilingual collection of investment, savings, retirement, loan and tax calculators for India. Runs in the browser with no account or backend. Estimates are illustrative. Review model limits below.

## Run locally

From the repository root run `python -m http.server 8000 --bind 127.0.0.1 --directory public` and visit http://127.0.0.1:8000/.

## GitHub and Vercel

Extract the archive into a fresh folder. Commit the extracted contents including .gitignore and vercel.json. Keep public/ intact. Review staged changes for secrets, personal data and exported reports before pushing. For an existing project, move old root site files out of the deployment tree and review Git history before changing visibility.

Import the repository in Vercel. Use the repository root, Other preset, no build command, output directory public and production branch main. No environment variables required. Check a preview first. Test switching languages, reopening a saved goal, and opening /xirr.html directly. Verify /tests/test.cjs and /source/generate.py return 404. Check production access in a signed-out browser.

## Development

- public/ contains the complete static deployment. The 42 English and Hindi pages are checked in.
- source/ contains the generator and base template. Edit these for page changes, then run `python -X utf8 source/generate.py` from the root. Review and commit regenerated HTML. Direct edits to generated HTML will be overwritten.
- Edit shared CSS and JS directly under public/.
- Run `node tests/test.cjs` for finance checks. For optional browser tests install Python Playwright and its Chromium browser, then run `python tests/audit.py` from the repository root.
- Saved goals and plans stay in browser storage. Shared links can include inputs. Use fictitious values in issues, demonstrations and screenshots.

## Financial review and limits
- Salary and other ordinary slab income must be entered AFTER deductions. Resident individuals only, new regime, tax year 2026–27. Excludes special-rate income, surcharge cases and tax credits. The model rounds taxable income and final liability to ₹10. Rates progress at 0, 5, 10, 15, 20, 25 and 30 percent in ₹4 lakh bands to ₹24 lakh, then 30 percent. Applies rebate and marginal relief at ₹12 lakh and adds 4 percent cess. Use the official filing portal to verify.
- EPF starts at the financial year opening. Twelve monthly credits receive 11 through 0 months of interest, equivalent to 5.5 monthly deposits earning a full year. Excludes EPS, tax and changes in salary or rates. NPS uses user-selected allocations without enforcing sector or exit rules. Neither is an entitlement quote.
- FIRE ignores volatility, tax, fees and changes in spending. The assumed withdrawal rate may exhaust savings. XIRR nets flows by date, uses actual days/365 and rejects multiple sign changes. Very extreme rates are unsupported. Prepayment assumes unchanged EMI and no charges.
- Legacy estimates use simplified timing. PPF and Sukanya do not enforce all scheme rules, eligibility or exact maturity dates. RD uses fractional quarter growth. GST assumes one user-entered rate. Stock average excludes charges. Goal SIP uses a future target and assumes no existing balance. The separate tracker measures current savings as a percentage of target.
- Review covers sample arithmetic and model assumptions. It is not certification, independent audit, regulatory approval or a guarantee of investment performance.

## Sources
- https://wmstatic-prd.incometaxindia.gov.in/documents/81799/11848482/memo-2026.pdf/fe530cfa-9c49-fc5c-4bfa-fc96fd5e7b7a?t=1770008674037&version=1.0
- https://www.incometaxindia.gov.in/documents/20117/43006/Income-tax-Act-2025_2026_2026-08-25_10-41-45_a1d3cd_en.pdf/b6240d88-c54c-d2b6-04ee-5703d0bcde4f
- https://npstrust.org.in/sites/default/files/NPS_Pension_Calculator_User_Manual.pdf
- https://eproceedings.epfindia.gov.in/uploads/judgement/279930000192025-1.pdf

=======
# sip-paudha
>>>>>>> fc3608189a5e07e7a3aec401e134fc625998b434
