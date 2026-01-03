'use client';

import React, { useState, useMemo } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { InputNumber, Select, Tooltip } from 'antd';
import { 
  CalculatorOutlined,
  QuestionCircleOutlined,
  DollarOutlined,
  PercentageOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import styles from './calculator.module.css';

// FBA费用数据（简化版）
const FBA_FEES = {
  small_standard: { base: 3.22, perLb: 0 },
  large_standard: { base: 3.86, perLb: 0.08 },
  small_oversize: { base: 9.73, perLb: 0.42 },
  medium_oversize: { base: 19.05, perLb: 0.42 },
  large_oversize: { base: 89.98, perLb: 0.83 },
};

const REFERRAL_FEES: Record<string, number> = {
  'electronics': 0.08,
  'clothing': 0.17,
  'home': 0.15,
  'beauty': 0.08,
  'toys': 0.15,
  'sports': 0.15,
  'books': 0.15,
  'other': 0.15,
};

const MARKETPLACES = [
  { value: 'US', label: '美国站 (amazon.com)' },
  { value: 'UK', label: '英国站 (amazon.co.uk)' },
  { value: 'DE', label: '德国站 (amazon.de)' },
  { value: 'JP', label: '日本站 (amazon.co.jp)' },
];

const CATEGORIES = [
  { value: 'electronics', label: '电子产品' },
  { value: 'clothing', label: '服装鞋靴' },
  { value: 'home', label: '家居厨房' },
  { value: 'beauty', label: '美妆个护' },
  { value: 'toys', label: '玩具游戏' },
  { value: 'sports', label: '运动户外' },
  { value: 'books', label: '图书文具' },
  { value: 'other', label: '其他类目' },
];

const SIZE_TIERS = [
  { value: 'small_standard', label: '小号标准尺寸' },
  { value: 'large_standard', label: '大号标准尺寸' },
  { value: 'small_oversize', label: '小号超大尺寸' },
  { value: 'medium_oversize', label: '中号超大尺寸' },
  { value: 'large_oversize', label: '大号超大尺寸' },
];

export default function CalculatorPage() {
  // 输入状态
  const [sellingPrice, setSellingPrice] = useState<number>(29.99);
  const [productCost, setProductCost] = useState<number>(5);
  const [shippingCost, setShippingCost] = useState<number>(3);
  const [weight, setWeight] = useState<number>(1);
  const [category, setCategory] = useState('other');
  const [sizeTier, setSizeTier] = useState('large_standard');
  const [marketplace, setMarketplace] = useState('US');
  const [otherCosts, setOtherCosts] = useState<number>(0);

  // 计算结果
  const calculations = useMemo(() => {
    // 亚马逊佣金
    const referralFeeRate = REFERRAL_FEES[category] || 0.15;
    const referralFee = sellingPrice * referralFeeRate;
    
    // FBA费用
    const fbaInfo = FBA_FEES[sizeTier as keyof typeof FBA_FEES];
    const fbaFee = fbaInfo.base + (weight > 1 ? (weight - 1) * fbaInfo.perLb : 0);
    
    // 总成本
    const totalCost = productCost + shippingCost + referralFee + fbaFee + otherCosts;
    
    // 利润
    const profit = sellingPrice - totalCost;
    
    // 利润率
    const profitMargin = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;
    
    // ROI
    const investment = productCost + shippingCost + otherCosts;
    const roi = investment > 0 ? (profit / investment) * 100 : 0;

    return {
      referralFee: referralFee.toFixed(2),
      referralFeeRate: (referralFeeRate * 100).toFixed(0),
      fbaFee: fbaFee.toFixed(2),
      totalCost: totalCost.toFixed(2),
      profit: profit.toFixed(2),
      profitMargin: profitMargin.toFixed(1),
      roi: roi.toFixed(1),
      isProfit: profit > 0,
    };
  }, [sellingPrice, productCost, shippingCost, weight, category, sizeTier, otherCosts]);

  return (
    <>
      <Header />
      
      <main className={styles.main}>
        <div className={styles.container}>
          {/* Page Header */}
          <div className={styles.pageHeader}>
            <div className={styles.headerIcon}>
              <CalculatorOutlined />
            </div>
            <div className={styles.headerText}>
              <h1>FBA利润计算器</h1>
              <p>精确计算亚马逊FBA产品利润，包含佣金、FBA费用等全部成本</p>
            </div>
          </div>

          <div className={styles.calculatorWrapper}>
            {/* Input Section */}
            <div className={styles.inputSection}>
              <div className={styles.card}>
                <h3 className={styles.cardTitle}>
                  <DollarOutlined /> 基本信息
                </h3>
                
                <div className={styles.formGrid}>
                  <div className={styles.formItem}>
                    <label>
                      站点
                      <Tooltip title="选择亚马逊销售站点">
                        <QuestionCircleOutlined className={styles.helpIcon} />
                      </Tooltip>
                    </label>
                    <Select
                      value={marketplace}
                      onChange={setMarketplace}
                      options={MARKETPLACES}
                      className={styles.select}
                    />
                  </div>
                  
                  <div className={styles.formItem}>
                    <label>
                      产品类目
                      <Tooltip title="不同类目的佣金比例不同">
                        <QuestionCircleOutlined className={styles.helpIcon} />
                      </Tooltip>
                    </label>
                    <Select
                      value={category}
                      onChange={setCategory}
                      options={CATEGORIES}
                      className={styles.select}
                    />
                  </div>
                  
                  <div className={styles.formItem}>
                    <label>
                      售价 ($)
                      <Tooltip title="产品在亚马逊上的销售价格">
                        <QuestionCircleOutlined className={styles.helpIcon} />
                      </Tooltip>
                    </label>
                    <InputNumber
                      value={sellingPrice}
                      onChange={(v) => setSellingPrice(v || 0)}
                      min={0}
                      step={0.01}
                      prefix="$"
                      className={styles.input}
                    />
                  </div>
                  
                  <div className={styles.formItem}>
                    <label>
                      产品成本 ($)
                      <Tooltip title="产品采购成本">
                        <QuestionCircleOutlined className={styles.helpIcon} />
                      </Tooltip>
                    </label>
                    <InputNumber
                      value={productCost}
                      onChange={(v) => setProductCost(v || 0)}
                      min={0}
                      step={0.01}
                      prefix="$"
                      className={styles.input}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.card}>
                <h3 className={styles.cardTitle}>
                  <InfoCircleOutlined /> 物流与尺寸
                </h3>
                
                <div className={styles.formGrid}>
                  <div className={styles.formItem}>
                    <label>
                      头程物流 ($)
                      <Tooltip title="从中国发往FBA仓库的运费">
                        <QuestionCircleOutlined className={styles.helpIcon} />
                      </Tooltip>
                    </label>
                    <InputNumber
                      value={shippingCost}
                      onChange={(v) => setShippingCost(v || 0)}
                      min={0}
                      step={0.1}
                      prefix="$"
                      className={styles.input}
                    />
                  </div>
                  
                  <div className={styles.formItem}>
                    <label>
                      产品重量 (磅)
                      <Tooltip title="产品包装后的重量，用于计算FBA费用">
                        <QuestionCircleOutlined className={styles.helpIcon} />
                      </Tooltip>
                    </label>
                    <InputNumber
                      value={weight}
                      onChange={(v) => setWeight(v || 0)}
                      min={0}
                      step={0.1}
                      suffix="lb"
                      className={styles.input}
                    />
                  </div>
                  
                  <div className={styles.formItem}>
                    <label>
                      尺寸分层
                      <Tooltip title="根据产品尺寸选择对应的FBA费用层级">
                        <QuestionCircleOutlined className={styles.helpIcon} />
                      </Tooltip>
                    </label>
                    <Select
                      value={sizeTier}
                      onChange={setSizeTier}
                      options={SIZE_TIERS}
                      className={styles.select}
                    />
                  </div>
                  
                  <div className={styles.formItem}>
                    <label>
                      其他费用 ($)
                      <Tooltip title="包装、标签、检测等其他费用">
                        <QuestionCircleOutlined className={styles.helpIcon} />
                      </Tooltip>
                    </label>
                    <InputNumber
                      value={otherCosts}
                      onChange={(v) => setOtherCosts(v || 0)}
                      min={0}
                      step={0.1}
                      prefix="$"
                      className={styles.input}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Results Section */}
            <div className={styles.resultSection}>
              <div className={styles.resultCard}>
                <h3 className={styles.resultTitle}>计算结果</h3>
                
                <div className={styles.resultMain}>
                  <div className={`${styles.profitBox} ${calculations.isProfit ? styles.profitPositive : styles.profitNegative}`}>
                    <span className={styles.profitLabel}>预估利润</span>
                    <span className={styles.profitValue}>
                      ${calculations.profit}
                    </span>
                    <span className={styles.profitMargin}>
                      利润率 {calculations.profitMargin}%
                    </span>
                  </div>
                </div>

                <div className={styles.resultDetails}>
                  <div className={styles.resultRow}>
                    <span>销售价格</span>
                    <span>${sellingPrice.toFixed(2)}</span>
                  </div>
                  <div className={styles.resultDivider} />
                  
                  <div className={styles.resultRow}>
                    <span>
                      亚马逊佣金 ({calculations.referralFeeRate}%)
                      <Tooltip title="根据类目不同，佣金比例从8%到17%不等">
                        <QuestionCircleOutlined className={styles.helpIconSmall} />
                      </Tooltip>
                    </span>
                    <span className={styles.negative}>-${calculations.referralFee}</span>
                  </div>
                  <div className={styles.resultRow}>
                    <span>
                      FBA配送费
                      <Tooltip title="根据产品尺寸和重量计算">
                        <QuestionCircleOutlined className={styles.helpIconSmall} />
                      </Tooltip>
                    </span>
                    <span className={styles.negative}>-${calculations.fbaFee}</span>
                  </div>
                  <div className={styles.resultRow}>
                    <span>产品成本</span>
                    <span className={styles.negative}>-${productCost.toFixed(2)}</span>
                  </div>
                  <div className={styles.resultRow}>
                    <span>头程物流</span>
                    <span className={styles.negative}>-${shippingCost.toFixed(2)}</span>
                  </div>
                  {otherCosts > 0 && (
                    <div className={styles.resultRow}>
                      <span>其他费用</span>
                      <span className={styles.negative}>-${otherCosts.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className={styles.resultDivider} />
                  <div className={`${styles.resultRow} ${styles.resultTotal}`}>
                    <span>总成本</span>
                    <span>${calculations.totalCost}</span>
                  </div>
                </div>

                <div className={styles.metrics}>
                  <div className={styles.metricItem}>
                    <PercentageOutlined />
                    <div className={styles.metricContent}>
                      <span className={styles.metricValue}>{calculations.roi}%</span>
                      <span className={styles.metricLabel}>投资回报率 (ROI)</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.disclaimer}>
                <InfoCircleOutlined />
                <span>
                  此计算器仅供参考，实际费用可能因产品尺寸、仓储时长、促销活动等因素而有所不同。
                  建议以亚马逊官方费用计算器结果为准。
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

