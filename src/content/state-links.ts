// Official state starting points compiled from the IRS State Links directory.
// State-specific rules, fees, and deadlines are intentionally not inferred here.
// Each state page labels coverage separately; Pennsylvania carries reviewed detail
// in src/content/state-resources.ts.

export type StateLinkRecord = {
  code: string;
  name: string;
  slug: string;
  nonprofitFilingUrl: string | null;
  charityUrl: string | null;
  taxUrl: string | null;
  irsUrl: string;
  employmentUrl: string;
};

export const STATE_LINKS: StateLinkRecord[] = [
  {
    "code": "AL",
    "name": "Alabama",
    "slug": "alabama",
    "nonprofitFilingUrl": "http://www.sos.alabama.gov/BusinessServices/Default.aspx",
    "charityUrl": "https://www.alabamaag.gov/licensing-registration/charitable-organizations/",
    "taxUrl": "https://www.revenue.alabama.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/alabama",
    "employmentUrl": "https://adol.alabama.gov/"
  },
  {
    "code": "AK",
    "name": "Alaska",
    "slug": "alaska",
    "nonprofitFilingUrl": "https://www.commerce.alaska.gov/cbp/main/",
    "charityUrl": "https://www.law.alaska.gov/department/civil/consumer/charities_list.html",
    "taxUrl": "https://tax.alaska.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/alaska",
    "employmentUrl": "https://labor.alaska.gov/"
  },
  {
    "code": "AZ",
    "name": "Arizona",
    "slug": "arizona",
    "nonprofitFilingUrl": "https://www.azcc.gov/",
    "charityUrl": "https://www.azcc.gov/",
    "taxUrl": "https://azdor.gov/forms/exempt-organization-forms",
    "irsUrl": "https://www.irs.gov/charities-non-profits/arizona",
    "employmentUrl": "https://www.azdes.gov/"
  },
  {
    "code": "AR",
    "name": "Arkansas",
    "slug": "arkansas",
    "nonprofitFilingUrl": "https://www.sos.arkansas.gov/business-commercial-services-bcs/nonprofit-charitable-entities/",
    "charityUrl": "https://arkansasag.gov/",
    "taxUrl": null,
    "irsUrl": "https://www.irs.gov/charities-non-profits/arkansas",
    "employmentUrl": "https://dws.arkansas.gov/"
  },
  {
    "code": "CA",
    "name": "California",
    "slug": "california",
    "nonprofitFilingUrl": "https://www.sos.ca.gov/business-programs/business-entities/forms/",
    "charityUrl": "https://oag.ca.gov/charities",
    "taxUrl": "http://www.taxes.ca.gov/exemptbus.html",
    "irsUrl": "https://www.irs.gov/charities-non-profits/california",
    "employmentUrl": "https://edd.ca.gov/"
  },
  {
    "code": "CO",
    "name": "Colorado",
    "slug": "colorado",
    "nonprofitFilingUrl": "http://www.sos.state.co.us/pubs/business/fileAForm.html",
    "charityUrl": "https://www.sos.state.co.us/pubs/charities/charitableHome.html",
    "taxUrl": "https://www.colorado.gov/pacific/tax/charitable-organizations",
    "irsUrl": "https://www.irs.gov/charities-non-profits/colorado",
    "employmentUrl": "https://cdle.colorado.gov/"
  },
  {
    "code": "CT",
    "name": "Connecticut",
    "slug": "connecticut",
    "nonprofitFilingUrl": "https://business.ct.gov/start/registering-your-business?language=en_US",
    "charityUrl": null,
    "taxUrl": "https://portal.ct.gov/DRS/Sales-Tax/Tax-Exemption-Programs-for-Nonprofit-Organizations",
    "irsUrl": "https://www.irs.gov/charities-non-profits/connecticut",
    "employmentUrl": "https://portal.ct.gov/dol"
  },
  {
    "code": "DE",
    "name": "Delaware",
    "slug": "delaware",
    "nonprofitFilingUrl": "http://www.corp.delaware.gov/corpformsexemptcorp09.shtml",
    "charityUrl": null,
    "taxUrl": "http://revenue.delaware.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/delaware",
    "employmentUrl": "https://labor.delaware.gov/"
  },
  {
    "code": "DC",
    "name": "District of Columbia",
    "slug": "district-of-columbia",
    "nonprofitFilingUrl": "https://dlcp.dc.gov/page/corporations-0",
    "charityUrl": "https://oag.dc.gov/nonprofits",
    "taxUrl": "https://otr.cfo.dc.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/district-of-columbia",
    "employmentUrl": "https://does.dc.gov/"
  },
  {
    "code": "FL",
    "name": "Florida",
    "slug": "florida",
    "nonprofitFilingUrl": "http://www.sunbiz.org/index.html",
    "charityUrl": "http://www.freshfromflorida.com/Divisions-Offices/Consumer-Services",
    "taxUrl": "https://floridarevenue.com/taxes/businesses/Pages/nonprofit.aspx",
    "irsUrl": "https://www.irs.gov/charities-non-profits/florida",
    "employmentUrl": "https://www.floridajobs.org/"
  },
  {
    "code": "GA",
    "name": "Georgia",
    "slug": "georgia",
    "nonprofitFilingUrl": "https://ecorp.sos.ga.gov/",
    "charityUrl": null,
    "taxUrl": "https://dor.georgia.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/georgia",
    "employmentUrl": "https://dol.georgia.gov/"
  },
  {
    "code": "HI",
    "name": "Hawaii",
    "slug": "hawaii",
    "nonprofitFilingUrl": "https://cca.hawaii.gov/breg/registration/dnc/",
    "charityUrl": "https://ag.hawaii.gov/tax/",
    "taxUrl": "https://tax.hawaii.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/hawaii",
    "employmentUrl": "https://labor.hawaii.gov/"
  },
  {
    "code": "ID",
    "name": "Idaho",
    "slug": "idaho",
    "nonprofitFilingUrl": "https://sos.idaho.gov/",
    "charityUrl": "https://www.ag.idaho.gov/consumer-protection/consumer-manuals/",
    "taxUrl": "https://tax.idaho.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/idaho",
    "employmentUrl": "https://www.labor.idaho.gov/"
  },
  {
    "code": "IL",
    "name": "Illinois",
    "slug": "illinois",
    "nonprofitFilingUrl": null,
    "charityUrl": "https://www.illinoisattorneygeneral.gov/consumer-protection/charities/",
    "taxUrl": "https://www.cyberdriveillinois.com/departments/business_services/home.html",
    "irsUrl": "https://www.irs.gov/charities-non-profits/illinois",
    "employmentUrl": "https://ides.illinois.gov/"
  },
  {
    "code": "IN",
    "name": "Indiana",
    "slug": "indiana",
    "nonprofitFilingUrl": "https://www.in.gov/sos/business/division-forms/business-forms/",
    "charityUrl": "https://www.in.gov/attorneygeneral/",
    "taxUrl": "https://www.in.gov/dor/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/indiana",
    "employmentUrl": "https://www.in.gov/dwd/"
  },
  {
    "code": "IA",
    "name": "Iowa",
    "slug": "iowa",
    "nonprofitFilingUrl": "http://sos.iowa.gov/",
    "charityUrl": "https://www.iowaattorneygeneral.gov/",
    "taxUrl": "https://revenue.iowa.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/iowa",
    "employmentUrl": "https://workforce.iowa.gov/"
  },
  {
    "code": "KS",
    "name": "Kansas",
    "slug": "kansas",
    "nonprofitFilingUrl": "https://www.sos.ks.gov/businesses/businesses.html",
    "charityUrl": "https://ag.ks.gov/",
    "taxUrl": "https://www.ksrevenue.org/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/kansas",
    "employmentUrl": "https://www.dol.ks.gov/"
  },
  {
    "code": "KY",
    "name": "Kentucky",
    "slug": "kentucky",
    "nonprofitFilingUrl": "https://www.sos.ky.gov/bus/business-filings/OnlineServices/Pages/default.aspx",
    "charityUrl": "https://www.ag.ky.gov/Resources/Consumer-Resources/charity/Pages/default.aspx",
    "taxUrl": "https://onestop.ky.gov/start/Pages/statetax.aspx",
    "irsUrl": "https://www.irs.gov/charities-non-profits/kentucky",
    "employmentUrl": "https://kcc.ky.gov/Pages/index.aspx"
  },
  {
    "code": "LA",
    "name": "Louisiana",
    "slug": "louisiana",
    "nonprofitFilingUrl": "https://www.sos.la.gov/",
    "charityUrl": "http://www.ag.state.la.us/Charities",
    "taxUrl": "https://revenue.louisiana.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/louisiana",
    "employmentUrl": "https://www.laworks.net/"
  },
  {
    "code": "ME",
    "name": "Maine",
    "slug": "maine",
    "nonprofitFilingUrl": "https://www.maine.gov/sos/",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/maine-charities-regulation",
    "taxUrl": "https://www.maine.gov/revenue/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/maine",
    "employmentUrl": "https://www.maine.gov/labor/"
  },
  {
    "code": "MD",
    "name": "Maryland",
    "slug": "maryland",
    "nonprofitFilingUrl": "https://sos.maryland.gov/Charity/Pages/default.aspx",
    "charityUrl": "https://sos.maryland.gov/Pages/default.aspx",
    "taxUrl": "https://www.marylandtaxes.gov/index.php",
    "irsUrl": "https://www.irs.gov/charities-non-profits/maryland",
    "employmentUrl": "https://labor.maryland.gov/"
  },
  {
    "code": "MA",
    "name": "Massachusetts",
    "slug": "massachusetts",
    "nonprofitFilingUrl": "http://www.sec.state.ma.us/cor/corpweb/cornp/npfrm.htm",
    "charityUrl": "http://www.mass.gov/ago/doing-business-in-massachusetts/public-charities-or-not-for-profits/",
    "taxUrl": "http://www.mass.gov/dor/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/massachusetts",
    "employmentUrl": "https://www.mass.gov/orgs/department-of-unemployment-assistance"
  },
  {
    "code": "MI",
    "name": "Michigan",
    "slug": "michigan",
    "nonprofitFilingUrl": "https://www.michigan.gov/lara",
    "charityUrl": "https://www.ag.state.mi.us/CharitableTrust/frmDisclaimer.aspx",
    "taxUrl": "https://www.michigan.gov/taxes/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/michigan",
    "employmentUrl": "https://www.michigan.gov/leo"
  },
  {
    "code": "MN",
    "name": "Minnesota",
    "slug": "minnesota",
    "nonprofitFilingUrl": "https://mblsportal.sos.state.mn.us/",
    "charityUrl": null,
    "taxUrl": null,
    "irsUrl": "https://www.irs.gov/charities-non-profits/minnesota",
    "employmentUrl": "https://www.dli.mn.gov/"
  },
  {
    "code": "MS",
    "name": "Mississippi",
    "slug": "mississippi",
    "nonprofitFilingUrl": "https://www.sos.ms.gov/charities",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/mississippi-charities-regulation",
    "taxUrl": "https://www.dor.ms.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/mississippi",
    "employmentUrl": "https://www.mdes.ms.gov/"
  },
  {
    "code": "MO",
    "name": "Missouri",
    "slug": "missouri",
    "nonprofitFilingUrl": "https://www.sos.mo.gov/",
    "charityUrl": "https://ago.mo.gov/get-help/programs-services-from-a-z/charity/",
    "taxUrl": "http://dor.mo.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/missouri",
    "employmentUrl": "https://labor.mo.gov/"
  },
  {
    "code": "MT",
    "name": "Montana",
    "slug": "montana",
    "nonprofitFilingUrl": "https://sosmt.gov/business/",
    "charityUrl": "https://dojmt.gov/",
    "taxUrl": "https://mtrevenue.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/montana",
    "employmentUrl": "https://dli.mt.gov/"
  },
  {
    "code": "NE",
    "name": "Nebraska",
    "slug": "nebraska",
    "nonprofitFilingUrl": "http://www.sos.state.ne.us/business/corp_serv/corp_form.html",
    "charityUrl": "http://nebraskaccess.nebraska.gov/nonprofit.asp",
    "taxUrl": "https://revenue.nebraska.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/nebraska",
    "employmentUrl": "https://dol.nebraska.gov/"
  },
  {
    "code": "NV",
    "name": "Nevada",
    "slug": "nevada",
    "nonprofitFilingUrl": "http://nvsos.gov/index.aspx?page=425",
    "charityUrl": "http://ag.nv.gov/",
    "taxUrl": "https://tax.nv.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/nevada",
    "employmentUrl": "https://detr.nv.gov/"
  },
  {
    "code": "NH",
    "name": "New Hampshire",
    "slug": "new-hampshire",
    "nonprofitFilingUrl": "https://sos.nh.gov/corporation-ucc-securities/corporation/forms-and-fees/domestic-and-foreign-nonprofit-corporation/",
    "charityUrl": "https://www.doj.nh.gov/",
    "taxUrl": "https://www.revenue.nh.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/new-hampshire",
    "employmentUrl": "https://www.nhes.nh.gov/"
  },
  {
    "code": "NJ",
    "name": "New Jersey",
    "slug": "new-jersey",
    "nonprofitFilingUrl": "https://www.nj.gov/treasury/revenue/gettingregistered.shtml",
    "charityUrl": "https://www.njconsumeraffairs.gov/",
    "taxUrl": "https://www.nj.gov/treasury/taxation/pdf/pubs/misc3.pdf",
    "irsUrl": "https://www.irs.gov/charities-non-profits/new-jersey",
    "employmentUrl": "https://www.nj.gov/labor/"
  },
  {
    "code": "NM",
    "name": "New Mexico",
    "slug": "new-mexico",
    "nonprofitFilingUrl": "https://www.sos.nm.gov/",
    "charityUrl": "https://www.nmag.gov/about-the-office/civil-affairs/charities/",
    "taxUrl": null,
    "irsUrl": "https://www.irs.gov/charities-non-profits/new-mexico",
    "employmentUrl": "https://www.dws.state.nm.us/"
  },
  {
    "code": "NY",
    "name": "New York",
    "slug": "new-york",
    "nonprofitFilingUrl": "https://dos.ny.gov/financial-reports-be-filed-certain-not-profit-organizations",
    "charityUrl": "https://www.charitiesnys.com/home.html",
    "taxUrl": "https://www.tax.ny.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/new-york",
    "employmentUrl": "https://dol.ny.gov/"
  },
  {
    "code": "NC",
    "name": "North Carolina",
    "slug": "north-carolina",
    "nonprofitFilingUrl": "https://www.sosnc.gov/",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/north-carolina-charities-regulation",
    "taxUrl": "http://www.dor.state.nc.us/publications/nonprofit.html",
    "irsUrl": "https://www.irs.gov/charities-non-profits/north-carolina",
    "employmentUrl": "https://www.des.nc.gov/"
  },
  {
    "code": "ND",
    "name": "North Dakota",
    "slug": "north-dakota",
    "nonprofitFilingUrl": "http://www.nd.gov/sos/nonprofit/registration/corporation/index.html",
    "charityUrl": "https://sos.nd.gov/business/nonprofit-services/charitable-organizations",
    "taxUrl": "http://www.nd.gov/tax/user/businesses",
    "irsUrl": "https://www.irs.gov/charities-non-profits/north-dakota",
    "employmentUrl": "https://www.jobsnd.com/"
  },
  {
    "code": "OH",
    "name": "Ohio",
    "slug": "ohio",
    "nonprofitFilingUrl": null,
    "charityUrl": "https://charitable.ohioago.gov/Charity-Registration",
    "taxUrl": "http://www.tax.ohio.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/ohio",
    "employmentUrl": "https://ohio.gov/"
  },
  {
    "code": "OK",
    "name": "Oklahoma",
    "slug": "oklahoma",
    "nonprofitFilingUrl": "https://www.sos.ok.gov/corp/filing.aspx",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/oklahoma-charities-regulation",
    "taxUrl": "http://www.oktax.state.ok.us/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/oklahoma",
    "employmentUrl": "https://oklahoma.gov/oesc.html"
  },
  {
    "code": "OR",
    "name": "Oregon",
    "slug": "oregon",
    "nonprofitFilingUrl": "http://sos.oregon.gov/business/Pages/domestic-nonprofit-corporation-forms.aspx",
    "charityUrl": "http://www.doj.state.or.us/charigroup/Pages/index.aspx",
    "taxUrl": "http://www.oregon.gov/DOR/pages/index.aspx",
    "irsUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/oregon",
    "employmentUrl": "https://www.oregon.gov/employ/Pages/default.aspx"
  },
  {
    "code": "PA",
    "name": "Pennsylvania",
    "slug": "pennsylvania",
    "nonprofitFilingUrl": "https://www.pa.gov/agencies/dos/programs/business/types-of-filings-and-registrations/pennsylvania-nonprofit-corporations",
    "charityUrl": "https://www.pa.gov/agencies/dos/programs/charities/information-for-charities/-charitable-organizations.html",
    "taxUrl": "https://www.pa.gov/agencies/revenue",
    "irsUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/pennsylvania",
    "employmentUrl": "https://www.pa.gov/agencies/dli"
  },
  {
    "code": "RI",
    "name": "Rhode Island",
    "slug": "rhode-island",
    "nonprofitFilingUrl": "https://www.sos.ri.gov/divisions/business-services/non-profit",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/rhode-island-charities-regulation",
    "taxUrl": "https://tax.ri.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/rhode-island",
    "employmentUrl": "https://dlt.ri.gov/"
  },
  {
    "code": "SC",
    "name": "South Carolina",
    "slug": "south-carolina",
    "nonprofitFilingUrl": "https://sos.sc.gov/online-filings",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/south-carolina-charities-regulation",
    "taxUrl": "https://dor.sc.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/south-carolina",
    "employmentUrl": "https://www.dew.sc.gov/"
  },
  {
    "code": "SD",
    "name": "South Dakota",
    "slug": "south-dakota",
    "nonprofitFilingUrl": "https://sdsos.gov/business-services/corporations/corporate-forms/nonprofit-corporations.aspx",
    "charityUrl": "https://consumer.sd.gov/",
    "taxUrl": "https://dor.sd.gov/businesses/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/south-dakota",
    "employmentUrl": "https://dlr.sd.gov/"
  },
  {
    "code": "TN",
    "name": "Tennessee",
    "slug": "tennessee",
    "nonprofitFilingUrl": "https://sos.tn.gov/business-services/business-entity-filings",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/tennessee-charities-regulation",
    "taxUrl": "https://www.tn.gov/revenue",
    "irsUrl": "https://www.irs.gov/charities-non-profits/tennessee",
    "employmentUrl": "https://www.tn.gov/workforce.html"
  },
  {
    "code": "TX",
    "name": "Texas",
    "slug": "texas",
    "nonprofitFilingUrl": "https://www.sos.state.tx.us/corp/nonprofit_org.shtml",
    "charityUrl": "https://comptroller.texas.gov/taxes/exempt/charitable.php",
    "taxUrl": "https://comptroller.texas.gov/taxes/exempt/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/texas",
    "employmentUrl": "https://www.twc.texas.gov/"
  },
  {
    "code": "UT",
    "name": "Utah",
    "slug": "utah",
    "nonprofitFilingUrl": "https://commerce.utah.gov/",
    "charityUrl": "https://commerce.utah.gov/",
    "taxUrl": "http://tax.utah.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/utah",
    "employmentUrl": "https://jobs.utah.gov/"
  },
  {
    "code": "VT",
    "name": "Vermont",
    "slug": "vermont",
    "nonprofitFilingUrl": null,
    "charityUrl": "https://ago.vermont.gov/divisions/charities-and-paid-fundraisers",
    "taxUrl": "https://tax.vermont.gov/business/nonprofits",
    "irsUrl": "https://www.irs.gov/charities-non-profits/vermont",
    "employmentUrl": "https://labor.vermont.gov/"
  },
  {
    "code": "VA",
    "name": "Virginia",
    "slug": "virginia",
    "nonprofitFilingUrl": "https://www.scc.virginia.gov/",
    "charityUrl": "http://www.vdacs.virginia.gov/consumer/index.shtml",
    "taxUrl": "http://www.tax.virginia.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/virginia",
    "employmentUrl": "https://www.vec.virginia.gov/"
  },
  {
    "code": "WA",
    "name": "Washington",
    "slug": "washington",
    "nonprofitFilingUrl": "https://www.sos.wa.gov/corps/forms.aspx",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/washington-charities-regulation",
    "taxUrl": "https://dor.wa.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/washington",
    "employmentUrl": "https://esd.wa.gov/"
  },
  {
    "code": "WV",
    "name": "West Virginia",
    "slug": "west-virginia",
    "nonprofitFilingUrl": "https://sos.wv.gov/",
    "charityUrl": "https://www.irs.gov/charities-non-profits/charitable-organizations/west-virginia-charities-regulation",
    "taxUrl": "http://tax.wv.gov/Pages/default.aspx",
    "irsUrl": "https://www.irs.gov/charities-non-profits/west-virginia",
    "employmentUrl": "https://workforcewv.org/"
  },
  {
    "code": "WI",
    "name": "Wisconsin",
    "slug": "wisconsin",
    "nonprofitFilingUrl": "https://dfi.wi.gov/Pages/BusinessServices/BusinessEntities/Forms.aspx",
    "charityUrl": "https://dfi.wi.gov/Pages/BusinessServices/CharitableProfessionalOrganizations/Forms.aspx",
    "taxUrl": "https://dfi.wi.gov/Pages/BusinessServices/CharitableProfessionalOrganizations/Forms.aspx",
    "irsUrl": "https://www.irs.gov/charities-non-profits/wisconsin",
    "employmentUrl": "https://dwd.wisconsin.gov/"
  },
  {
    "code": "WY",
    "name": "Wyoming",
    "slug": "wyoming",
    "nonprofitFilingUrl": "https://sos.wyo.gov/Business/Default.aspx",
    "charityUrl": "https://ag.wyo.gov/",
    "taxUrl": "https://revenue.wyo.gov/",
    "irsUrl": "https://www.irs.gov/charities-non-profits/wyoming",
    "employmentUrl": "https://dws.wyo.gov/"
  }
];
