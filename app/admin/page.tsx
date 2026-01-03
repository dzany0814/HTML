"use client";

import { Card, Row, Col, Statistic } from "antd";
import {
  FileTextOutlined,
  AuditOutlined,
  CheckCircleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import styles from "./dashboard.module.css";

export default function AdminDashboard() {
  return (
    <div className={styles.dashboard}>
      <h2 className={styles.title}>控制台概览</h2>
      <p className={styles.subtitle}>欢迎使用 Amazon 卖家资讯站后台管理系统</p>

      <Row gutter={[16, 16]} className={styles.statsRow}>
        <Col xs={24} sm={12} lg={6}>
          <Card className={styles.statCard}>
            <Statistic
              title="内容总数"
              value={0}
              prefix={<FileTextOutlined className={styles.iconBlue} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className={styles.statCard}>
            <Statistic
              title="待审核"
              value={0}
              prefix={<AuditOutlined className={styles.iconOrange} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className={styles.statCard}>
            <Statistic
              title="已发布"
              value={0}
              prefix={<CheckCircleOutlined className={styles.iconGreen} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className={styles.statCard}>
            <Statistic
              title="今日浏览"
              value={0}
              prefix={<EyeOutlined className={styles.iconPurple} />}
            />
          </Card>
        </Col>
      </Row>

      <Card className={styles.infoCard}>
        <h3>快速开始</h3>
        <ul className={styles.infoList}>
          <li>📝 <strong>内容管理</strong>：创建、编辑和管理网站内容（资讯、工具等）</li>
          <li>✅ <strong>审核队列</strong>：审核编辑提交的内容，批准或驳回</li>
          <li>📊 <strong>审计日志</strong>：查看所有操作记录，追踪内容变更历史</li>
          <li>🔄 <strong>版本控制</strong>：每次编辑自动创建版本，支持一键回滚</li>
        </ul>
      </Card>

      <Card className={styles.infoCard}>
        <h3>工作流程</h3>
        <div className={styles.workflow}>
          <div className={styles.workflowStep}>
            <div className={styles.stepNumber}>1</div>
            <div className={styles.stepContent}>
              <strong>创建/编辑</strong>
              <p>编辑人员创建或修改内容</p>
            </div>
          </div>
          <div className={styles.workflowArrow}>→</div>
          <div className={styles.workflowStep}>
            <div className={styles.stepNumber}>2</div>
            <div className={styles.stepContent}>
              <strong>提交审核</strong>
              <p>提交给审核人员审核</p>
            </div>
          </div>
          <div className={styles.workflowArrow}>→</div>
          <div className={styles.workflowStep}>
            <div className={styles.stepNumber}>3</div>
            <div className={styles.stepContent}>
              <strong>审核通过</strong>
              <p>审核员批准内容</p>
            </div>
          </div>
          <div className={styles.workflowArrow}>→</div>
          <div className={styles.workflowStep}>
            <div className={styles.stepNumber}>4</div>
            <div className={styles.stepContent}>
              <strong>发布上线</strong>
              <p>内容正式发布到前台</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

