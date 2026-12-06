# Simon Hyde ePortfolio

Personal portfolio website for Simon Hyde (BA Business and Digital Technology, IADT, Year 2).
Covers two assignments: the Online Content Creation ePortfolio and the Cloud & GenAI personal website portfolio.

**Live site:** https://d30oakw4xcwvwy.cloudfront.net

## Pages
- **Home / About me**: name pyramid with the Kneecap shoe film playing through the letters, bio, skills, selected work
- **Podcast**: Breakin' Brawlz MMA Podcast, custom audio player with visualiser, reflection
- **Email campaign**: personalised launch email with three personalisation elements, reflection
- **Kneecap x The Estate**: concept sneaker campaign, promo film, vertical cut, reflection
- **Contact**: email, LinkedIn, GitHub, CV section

## How it is built
- Plain HTML, CSS and JavaScript, no framework. Pages share one stylesheet (`site/assets/css/site.css`) and one script (`site/assets/js/site.js`).
- `src/pages/*.html` hold each page's content; `python3 src/build_site.py` wraps them in the shared header and footer and writes `site/`.
- Accessible by design: skip link, landmarks, alt text, keyboard-operable tabs and player, visible focus, and all motion switched off for visitors who ask for reduced motion.

## How it is hosted (AWS, eu-west-1 Ireland)
```
Visitor --HTTPS--> Amazon CloudFront (d30oakw4xcwvwy.cloudfront.net)
                        |  Origin Access Control (signed requests)
                        v
                   Amazon S3 bucket: simon-hyde-iadt-portfolio (private, Block Public Access on)
```
- **S3** stores the files. The bucket is private: its policy lets only this CloudFront distribution read objects.
- **CloudFront** serves the site over HTTPS from edge locations near the visitor, redirects HTTP to HTTPS, compresses files, and adds security headers. A custom 404 page handles missing pages.
- **IAM**: everything is built and deployed by the IAM user `SimonIAM` (PowerUserAccess), never the root user.
- **Cost**: storage and traffic for a site this size stay within the AWS Free Tier; a budget alert is set on the account.
