import puppeteer from 'puppeteer';
const URL = 'http://books.toscrape.com/catalogue/category/books/mystery_3/index.html';

describe('Mystery books catalog page', () => {
  let browser, page;
  beforeEach(async () => {
    try {
      browser = await puppeteer.launch({ headless: true });
      page = await browser.newPage();
      await page.goto(URL, { waitUntil: 'networkidle2' });
    } catch (error) {
      console.error(error, 'Error in beforeEach');
    }
  }, 30000);
  afterEach(async () => { await browser.close(); });

  test('Page title is correct', async () => {
    const title = await page.title();
    expect(title).toContain('Mystery');
  });

  test('Product grid is present on the page', async () => {
    const grid = await page.$('ol.row');
    expect(grid).not.toBeNull();
  });

  test('Product count is greater than zero', async () => {
    const items = await page.$$('.product_pod');
    expect(items.length).toBeGreaterThan(0);
  });

  test('Each product has a non-empty title', async () => {
    const titles = await page.$$eval('.product_pod h3 a', els =>
      els.map(e => e.getAttribute('title').trim())
    );
    expect(titles.length).toBeGreaterThan(0);
    titles.forEach(t => expect(t.length).toBeGreaterThan(0));
  });

  test('Each product has a valid price', async () => {
    const prices = await page.$$eval('.price_color', els =>
      els.map(e => e.textContent.trim())
    );
    expect(prices.length).toBeGreaterThan(0);
    prices.forEach(p => expect(p).toMatch(/£\d+\.\d+/));
  });

  test('Each product has a star rating', async () => {
    const ratings = await page.$$eval('.star-rating', els =>
      els.map(e => e.className)
    );
    expect(ratings.length).toBeGreaterThan(0);
    ratings.forEach(r => expect(r).toMatch(/star-rating (One|Two|Three|Four|Five)/));
  });

  test('Filters sidebar is present', async () => {
    const sidebar = await page.$('.side_categories');
    expect(sidebar).not.toBeNull();
  });

  test('Filters contain at least one category', async () => {
    const filters = await page.$$('.side_categories ul li');
    expect(filters.length).toBeGreaterThan(0);
  });

  test('Clicking a book opens its detail page', async () => {
    const firstBookHref = await page.$eval('.product_pod h3 a', el => el.getAttribute('href'));
    const detailURL = `http://books.toscrape.com/catalogue/${firstBookHref.replace('../../../', '')}`;
    await page.goto(detailURL, { waitUntil: 'networkidle2' });
    const header = await page.$('.product_main h1');
    expect(header).not.toBeNull();
  });

  test('Detail page shows price and availability', async () => {
    const firstBookHref = await page.$eval('.product_pod h3 a', el => el.getAttribute('href'));
    const detailURL = `http://books.toscrape.com/catalogue/${firstBookHref.replace('../../../', '')}`;
    await page.goto(detailURL, { waitUntil: 'networkidle2' });
    const price = await page.$eval('.price_color', el => el.textContent.trim());
    const availability = await page.$eval('.availability', el => el.textContent.trim());
    expect(price).toMatch(/£\d+\.\d+/);
    expect(availability).toContain('In stock');
  });
});