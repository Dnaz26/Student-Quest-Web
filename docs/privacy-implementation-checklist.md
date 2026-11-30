# Privacy implementation checklist

Not for the public website. These items were not resolved from the product, so they are not stated as facts in the public policy.

- No approved business mailing address is in the website project or the iPhone settings source. The public policy uses email only.
- Supabase backup retention, log retention, and project region are not set in this repository. No retention number was invented.
- OpenAI and DeepSeek request settings do not include a no-training flag. Their contracts and dashboard retention settings were not reviewed. The public policy says that limit is unknown.
- There is no in-app consent or withdrawal control for using student information to improve Questy for other students. The public policy says the control does not exist.
- Neither the website Settings screen nor the iPhone settings source includes a Delete Account button. Deletion is an email request. It was not tested against a live account in this pass.
- The supplied statement that other users can see profile photos and dream schools does not match the website or the iPhone comparison code. Those screens use generated examples, not other accounts.
- RELEASE BLOCKER: age rules do not match. The website date-of-birth check allows ages 10 through 22. The iPhone date picker only accepts a birthday that makes the student at least 14. The old Terms assumed 13+. There is no parent or guardian consent screen on either product. Do not treat the public pages as a completed age policy. Owner approval is required before changing the website check, the iPhone check, or existing accounts. A consistent rule has to be chosen and implemented in both products, including what happens to accounts already created.
- The website stores race, family assets, gender, date of birth, and phone in the browser. Its Supabase home snapshot writer does not upload race or family assets. The iPhone upload includes race and income and does not include family assets.
- The public Terms no longer contain the partner draft, brackets, or review appendix. They keep the prior warranty, no dollar cap, no user indemnity, no arbitration, and New York governing-law language. Counsel sign-off of those choices is not recorded in this repository. The product does not show an agreement checkbox, and it does not send a 30-day notice before Terms changes. The public Terms say that.
- Signup is not an email-or-phone choice on one form. The website Get Started screen requires a phone number and does not ask for email. The iPhone Get Started screen requires a phone number, and the iPhone welcome screen can also use Apple or Google.
- The iPhone source still has support@studentquestapp.com in SettingsSupportLinks. That file is outside this website project and was not changed.
- Apple subscription product IDs and whether the live App Store build is selling the $3.99 monthly and $36.99 yearly plans were not changed and were not re-checked in App Store Connect.
