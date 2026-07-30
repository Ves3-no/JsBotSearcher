const express = require('express');
const { chromium } = require('playwright');


const app = express();
const PORT = 3000;

app.use(express.json());

async function ElkjopGetInfo(page){
    const results = []
    const items = (await page.locator('a[data-testid="product-card"]').all()).slice(0, 5)
    console.log(items)
    for(const li of items){

        const title = await li.locator('h2').innerText();
        const itemprice = await li.locator('[data-primary-price]').getAttribute('data-primary-price');
        const link = await li.getAttribute('href');
        const fulllink = `https://www.elkjop.no${link}`
        const result = {name: title, price: itemprice, store: "elkjop", link: fulllink}
        results.push(result)
        
    };
    return(results)
}
async function PowerGetInfo(page){
    const results = []
    const items = (await page.locator('pwr-landscape-product-item').all()).slice(0, 5)
    console.log(items)

    for(const li of items){
        await li.scrollIntoViewIfNeeded().catch(() => {});
        const title = await li.locator('.product-title').innerText();
        const itemprice = await li.locator('data.main-price').getAttribute('aria-label').catch(() => null)     
        const link = await li.locator('> a').getAttribute('href').catch(() => '');
        const fulllink = `https://www.power.no${link}`
        const result = {name: title, price: itemprice, store: "power", link: fulllink}
        results.push(result)
        
    };
    return(results)

}

app.get('/item', async (req, res) => {
    const search = req.query.search

    const browser = await chromium.launch({ headless: false })

    const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36...',
    viewport: { width: 1280, height: 720 }
    });

    try{
        let list1 = [];
        const page1 = await context.newPage();
        await page1.goto(`https://www.power.no/search/?q=${search}`, { waitUntil: 'domcontentloaded' })
        await page1.locator('.coi-banner__accept, #onetrust-accept-btn-handler, button:has-text("Godta")')
        .first()
        .click({ timeout: 3000 })
        .catch(() => {});
        list1 = await PowerGetInfo(page1)
        //id cc-btn-accept


        let list2 = [];
        const page2 = await context.newPage();
        await page2.goto(`https://www.elkjop.no/search?q=${search}`, { waitUntil: 'domcontentloaded' })
        await page2.locator('#onetrust-accept-btn-handler, .coi-banner__accept, button:has-text("Godta")')
        .first()
        .click({ timeout: 3000 })
        .catch(() => {});
        //id cc-btn-accept
        list2 = await ElkjopGetInfo(page2)

        const items = [...list1, ...list2]
        
        await browser.close();

        res.json(items);
    }   catch (error) {
        console.error('Error fetching the page:', error);
        res.status(500).send(error.message);
    }
    
})
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

