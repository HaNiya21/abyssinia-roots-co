<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Product variants store size in option1 and fabric color in option2; each variant's supplier_product_code must be the exact Inkthreadable color+size code, because orders are sent to production with that code.
- Store new color previews in product_images with alt_text `Color: <fabric color>`; resolve them before legacy handle maps so catalog additions need no hardcoded preview entries.
- Store new catalog artwork and previews as CDN assets with committed src/assets/design-drafts pointers to keep binaries out of Git.
- Centralize purchase eligibility in purchasing.ts and validate it through purchasing.server.ts for cart additions and both checkout paths, so browser state cannot bypass availability rules. Expose only readiness booleans, never credentials.

- Storefront collection covers use collections.image and listings show only active products; archive retired merchandise instead of deleting it to preserve historical orders.
- Doormat preview composites are display-only and must not replace design_urls artwork; preserve source lettering while matching the supplier's mat template.
- Tote ordering uses the shared purchasing color allowlist and exact catalog variant supplier codes; retain retired variants for historical orders, but hide them from current color choices.

- Purchase and production submission must use the same owner-confirmed SKU check against the selected catalog variant; never treat a product default or internal shop SKU as supplier confirmation.
