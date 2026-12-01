import { describe, expect, it } from 'vitest'
import { publicLeads, targetCompanyTypes } from '../src/lib/productMarketMap'
import { buildBriefIntroductionDraft, validBriefIntroductionDraft } from '../src/lib/briefIntroductionDraft'
import { functionalProductPitch } from '../src/lib/functionalProductPitch'

describe('sourced functions follow the product and application', () => {
  it('keeps untreated PP separate from wood, ink and aluminum evaluation', () => {
    const pp=publicLeads.find(lead=>lead.id==='schramm-coatings-offenbach')!
    expect(functionalProductPitch(pp)?.introduction).toContain('primarily used in untreated-PP primers')
    for(const id of ['colorificio-feroni-oppeano','teknova-esenyurt','globalcolor-suzano']){
      const pitch=functionalProductPitch(publicLeads.find(lead=>lead.id===id)!)!
      expect(pitch.introduction).toContain('polyolefin dispersion')
      expect(pitch.introduction).not.toContain('untreated-PP')
      expect(pitch.limits).toMatch(/Do not transfer|do not imply/)
    }
  })
  it('describes our fertilizer route without attributing it to neem, sulfur or inhibitor-coated customers', () => {
    for(const id of ['farmhannong-ulsan','rcf-mumbai','vital-agri-nutrients-lahore']){
      const pitch=functionalProductPitch(publicLeads.find(lead=>lead.id===id)!)!
      expect(pitch.introduction).toContain('We supply a reactive raw material')
      expect(pitch.introduction).not.toMatch(/your (polyurethane|polymer)|same coating|release period/i)
      expect(pitch.limits).toContain('not the customer’s existing coating chemistry')
    }
  })
  it('does not turn ELO research into a demonstrated anticorrosion result or regulated-use approval', () => {
    const coating=functionalProductPitch(publicLeads.find(lead=>lead.id==='vernital-cercola')!)!
    expect(coating.introduction).toContain('trials in coatings')
    expect(coating.introduction).not.toMatch(/anticorrosion|chemical resistance|guarantee/i)
    expect(coating.limits).toContain('not a test of this grade')
    const pvc=functionalProductPitch(publicLeads.find(lead=>lead.id==='vinyl-base-ipoh')!)!
    expect(pvc.introduction).not.toMatch(/medical|approved|food.contact/)
    expect(pvc.limits).toContain('PVC requires the saved independent extension')
  })
  it('keeps Chinese card evaluation topics available for every published product match', () => {
    for (const lead of publicLeads) {
      const topic = functionalProductPitch(lead)?.cardEvaluation
      expect(topic, lead.id).toBeTruthy()
      expect(topic, lead.id).toContain('评估')
      expect(topic, lead.id).not.toMatch(/保证|已相容|已采购/)
    }
  })
  it('keeps the guide-supported metal primer route grade-specific in cards and stored drafts', () => {
    const pp = publicLeads.find(lead => lead.productId === 'cpp-cpo' && lead.companyEvidence.applicationId === 'cpp-pp-printing-ink')!
    const metal = { ...pp, targetCompanyTypeId: 'cpp-metal-primer-formulator', companyEvidence: { ...pp.companyEvidence, applicationId: 'cpp-elastomer-metal-adhesion' } }
    const pitch = functionalProductPitch(metal)!
    expect(pitch.introduction).toContain('NL-MD100-20')
    expect(pitch.introduction).toContain('metal-adhesion formulation trials')
    expect(pitch.introduction).not.toMatch(/\bPP adhesion|guarantee|corrosion protection/)
    expect(pitch.cardEvaluation).toContain('金属附着')
    expect(pitch.limits).toContain('No confirmed customer binder chemistry')
    expect(targetCompanyTypes.find(type => type.id === metal.targetCompanyTypeId)?.applicationReferences)
      .toEqual([{ layer: 'tds-verified', applicationId: 'cpp-elastomer-metal-adhesion' }])
    const fact = 'Your primer lists aluminium and steel substrates.'
    const draft = buildBriefIntroductionDraft(metal, fact)
    expect(validBriefIntroductionDraft(draft, metal, fact)).toBe(true)
    expect(draft.body).toContain('NL-MD100-20')
    expect(draft.body).not.toContain('PP adhesion-formulation')
    expect(functionalProductPitch(pp)?.introduction).toContain('PP adhesion evaluation')
  })
})
