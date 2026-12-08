import type { Metadata } from "next";
import BrandList from "./BrandList";
import { brands } from "@/lib/brands";
import { products } from "@/lib/model";
import { PX_BRANDS } from "@/data/px";

export const metadata: Metadata = { title: "브랜드별로 보기 | 정함", description: "닥터지, 라운드랩, 아누아 등 브랜드별로 제품을 모아 전성분과 정가를 비교합니다." };

export default function BrandsPage() {
  return (
    <div className="page pb-10 pt-8 sm:pt-12">
      <section>
        <div>
          <h1 className="h1">브랜드 {brands.length}곳, 한눈에</h1>
          <p className="mt-2 max-w-sm text-[17px] leading-7 text-steel">제품 {products.length}개를 브랜드별로 모았습니다. 쓰는 브랜드를 눌러 보세요.</p>
        </div>
      </section>
      <BrandList brands={brands.map((b) => ({ name: b.name, count: b.count, px: PX_BRANDS.has(b.name), forMen: b.forMen, avgPrice: b.avgPrice, bestRank: b.bestRank, categories: b.categories }))} />
    </div>
  );
}
