'use client';

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { EditOutlined, DeleteOutlined, PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { Button, Popconfirm, message, Tooltip } from 'antd';
import { useRouter } from 'next/navigation';
import styles from './AdminToolbar.module.css';

interface AdminToolbarProps {
  contentId?: string;
  contentType?: 'news' | 'tool' | 'page';
  onEdit?: () => void;
  onDelete?: () => void;
  showCreate?: boolean;
  createLink?: string;
  position?: 'fixed' | 'inline' | 'card';
}

export default function AdminToolbar({
  contentId,
  contentType = 'news',
  onEdit,
  onDelete,
  showCreate = false,
  createLink,
  position = 'inline',
}: AdminToolbarProps) {
  const { isAdmin, loading } = useAuth();
  const router = useRouter();

  if (loading || !isAdmin) {
    return null;
  }

  const handleEdit = () => {
    if (onEdit) {
      onEdit();
    } else if (contentId) {
      router.push(`/admin/content/${contentId}/edit`);
    }
  };

  const handleDelete = async () => {
    if (onDelete) {
      onDelete();
      return;
    }
    
    if (!contentId) return;

    try {
      const res = await fetch(`/api/admin/content/${contentId}/delete`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        message.error(data?.error || '删除失败');
        return;
      }

      message.success('删除成功');
      router.refresh();
      
      // 如果在详情页，跳转回列表
      if (contentType === 'news') {
        router.push('/news');
      } else if (contentType === 'tool') {
        router.push('/tools');
      }
    } catch {
      message.error('删除失败');
    }
  };

  const handleCreate = () => {
    if (createLink) {
      router.push(createLink);
    } else {
      router.push('/admin/content?action=create');
    }
  };

  return (
    <div className={`${styles.toolbar} ${styles[position]}`}>
      <Tooltip title="管理员工具">
        <span className={styles.badge}>
          <SettingOutlined /> 管理
        </span>
      </Tooltip>

      {showCreate && (
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
          className={styles.createBtn}
        >
          新建
        </Button>
      )}

      {contentId && (
        <>
          <Button
            icon={<EditOutlined />}
            onClick={handleEdit}
            className={styles.editBtn}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description="删除后无法恢复，确定要删除吗？"
            onConfirm={handleDelete}
            okText="确认"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              className={styles.deleteBtn}
            >
              删除
            </Button>
          </Popconfirm>
        </>
      )}
    </div>
  );
}


