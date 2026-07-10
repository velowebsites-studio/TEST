// Static site assembler: stitches shared head/header/footer partials around
// per-page body content, rewriting {{BASE}} for the page's folder depth.
// Run with `npm run build:pages` (or `npm run build` to also rebuild CSS).
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SITE_ORIGIN = 'https://velowebsites-studio.github.io/TEST';

function read(p) {
    return fs.readFileSync(path.join(ROOT, p), 'utf8');
}

const headTpl = read('src/partials/head.html');
const headerTpl = read('src/partials/header.html');
const footerTpl = read('src/partials/footer.html');

const LOCAL_BUSINESS_LD = `    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": "SH Contracting",
        "description": "Forestry clearance, stump extraction, bulk site preparation, and drainage excavation contractor.",
        "telephone": "+447423228118",
        "areaServed": ["Sizewell", "Ipswich", "Lowestoft", "Bury St Edmunds", "Felixstowe", "Suffolk"],
        "priceRange": "Contact for quote"
    }
    </script>
`;

function fillTemplate(tpl, vars) {
    return tpl.replace(/{{(\w+)}}/g, (_, key) => {
        if (!(key in vars)) throw new Error(`Missing template var: ${key}`);
        return vars[key];
    });
}

function buildPage({ outPath, base, title, description, bodyFile, extraSchema }) {
    const canonical = `${SITE_ORIGIN}/${outPath.replace(/index\.html$/, '')}`;
    const extraHead = LOCAL_BUSINESS_LD + (extraSchema ? extraSchema + '\n' : '');

    const head = fillTemplate(headTpl, {
        TITLE: title,
        DESCRIPTION: description,
        CANONICAL: canonical,
        BASE: base,
        EXTRA_HEAD: extraHead
    });
    const header = headerTpl.replace(/{{BASE}}/g, base);
    const bodyContent = read(bodyFile);
    const footer = footerTpl.replace(/{{BASE}}/g, base);

    const html = `${head}${header}${bodyContent}${footer}\n</body>\n</html>\n`;

    const fullOutPath = path.join(ROOT, outPath);
    fs.mkdirSync(path.dirname(fullOutPath), { recursive: true });
    fs.writeFileSync(fullOutPath, html);
    console.log('built', outPath);
}

const serviceSchema = (name, description, url) => `    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "Service",
        "serviceType": "${name}",
        "description": "${description}",
        "provider": { "@type": "LocalBusiness", "name": "SH Contracting", "telephone": "+447423228118" },
        "areaServed": ["Sizewell", "Ipswich", "Lowestoft", "Bury St Edmunds", "Felixstowe", "Suffolk"],
        "url": "${url}"
    }
    </script>`;

const breadcrumbSchema = (name, url) => `    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "${SITE_ORIGIN}/" },
            { "@type": "ListItem", "position": 2, "name": "${name}", "item": "${url}" }
        ]
    }
    </script>`;

const pages = [
    {
        outPath: 'index.html',
        base: '',
        title: 'SH Contracting | Forestry & Civil Construction Services',
        description: 'SH Contracting provides commercial forestry clearance, stump extraction, bulk site preparation, and drainage excavation across Sizewell, Ipswich, Lowestoft, Bury St Edmunds, and Felixstowe. CPCS licensed operators.',
        bodyFile: 'src/pages/home.html'
    },
    {
        outPath: 'privacy.html',
        base: '',
        title: 'Privacy Policy | SH Contracting',
        description: 'How SH Contracting collects and uses information submitted through this website.',
        bodyFile: 'src/pages/privacy.html'
    },
    {
        outPath: 'terms.html',
        base: '',
        title: 'Terms of Operations | SH Contracting',
        description: 'Terms governing the use of the SH Contracting website.',
        bodyFile: 'src/pages/terms.html'
    },
    {
        outPath: '404.html',
        base: '',
        title: 'Page Not Found | SH Contracting',
        description: 'The page you are looking for could not be found.',
        bodyFile: 'src/pages/404.html'
    },
    {
        outPath: 'services/stump-clearance.html',
        base: '../',
        title: 'Commercial Stump Clearance in Suffolk | SH Contracting',
        description: 'Commercial tree stump and root extraction across Suffolk, clearing sites ready for construction, drainage, or agricultural reuse.',
        bodyFile: 'src/pages/service-stump-clearance.html',
        extraSchema: serviceSchema('Commercial Stump Clearance', 'Extraction of tree stumps and root networks to prepare commercial and agricultural sites in Suffolk.', `${SITE_ORIGIN}/services/stump-clearance.html`) + '\n' + breadcrumbSchema('Stump Clearance', `${SITE_ORIGIN}/services/stump-clearance.html`)
    },
    {
        outPath: 'services/site-preparation.html',
        base: '../',
        title: 'Bulk Site Preparation & Groundworks | SH Contracting',
        description: 'Clear-cutting, land clearing, and aggregate grading for commercial developments and road expansions throughout Suffolk.',
        bodyFile: 'src/pages/service-site-preparation.html',
        extraSchema: serviceSchema('Bulk Site Preparation', 'Land clearing, grading, and groundworks preparation for commercial developments in Suffolk.', `${SITE_ORIGIN}/services/site-preparation.html`) + '\n' + breadcrumbSchema('Site Preparation', `${SITE_ORIGIN}/services/site-preparation.html`)
    },
    {
        outPath: 'services/drainage-excavation.html',
        base: '../',
        title: 'Utility Drainage Excavation | SH Contracting',
        description: 'Precision drainage trenching and utility excavation, working directly with civil engineers on pipe runs across Suffolk.',
        bodyFile: 'src/pages/service-drainage-excavation.html',
        extraSchema: serviceSchema('Utility Drainage Excavation', 'Drainage trenching and utility excavation for civil engineering pipe runs in Suffolk.', `${SITE_ORIGIN}/services/drainage-excavation.html`) + '\n' + breadcrumbSchema('Drainage Excavation', `${SITE_ORIGIN}/services/drainage-excavation.html`)
    },
    {
        outPath: 'areas/sizewell.html',
        base: '../',
        title: 'Forestry & Groundworks Contractor in Sizewell | SH Contracting',
        description: 'SH Contracting is based in and around Sizewell, providing forestry clearance and groundworks including work supporting the Sizewell nuclear site area.',
        bodyFile: 'src/pages/area-sizewell.html',
        extraSchema: breadcrumbSchema('Sizewell', `${SITE_ORIGIN}/areas/sizewell.html`)
    },
    {
        outPath: 'areas/ipswich.html',
        base: '../',
        title: 'Forestry & Groundworks Contractor Serving Ipswich | SH Contracting',
        description: 'Forestry clearance, stump extraction, and groundworks contracting serving Ipswich and the surrounding area.',
        bodyFile: 'src/pages/area-ipswich.html',
        extraSchema: breadcrumbSchema('Ipswich', `${SITE_ORIGIN}/areas/ipswich.html`)
    },
    {
        outPath: 'areas/lowestoft.html',
        base: '../',
        title: 'Forestry & Groundworks Contractor Serving Lowestoft | SH Contracting',
        description: 'Forestry clearance, stump extraction, and groundworks contracting serving Lowestoft and the surrounding area.',
        bodyFile: 'src/pages/area-lowestoft.html',
        extraSchema: breadcrumbSchema('Lowestoft', `${SITE_ORIGIN}/areas/lowestoft.html`)
    },
    {
        outPath: 'areas/bury-st-edmunds.html',
        base: '../',
        title: 'Forestry & Groundworks Contractor Serving Bury St Edmunds | SH Contracting',
        description: 'Forestry clearance, stump extraction, and groundworks contracting serving Bury St Edmunds and the surrounding area.',
        bodyFile: 'src/pages/area-bury-st-edmunds.html',
        extraSchema: breadcrumbSchema('Bury St Edmunds', `${SITE_ORIGIN}/areas/bury-st-edmunds.html`)
    },
    {
        outPath: 'areas/felixstowe.html',
        base: '../',
        title: 'Forestry & Groundworks Contractor Serving Felixstowe | SH Contracting',
        description: 'Forestry clearance, stump extraction, and groundworks contracting serving Felixstowe and the surrounding area.',
        bodyFile: 'src/pages/area-felixstowe.html',
        extraSchema: breadcrumbSchema('Felixstowe', `${SITE_ORIGIN}/areas/felixstowe.html`)
    }
];

pages.forEach(buildPage);

// Sitemap
const urls = pages.map(p => `${SITE_ORIGIN}/${p.outPath.replace(/index\.html$/, '')}`);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);
console.log('built sitemap.xml');
