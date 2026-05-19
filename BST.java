import java.util.LinkedList;
import java.util.Queue;

public class BST {
    
    public static class Node{
        int data;
        Node left;
        Node right;

        Node(int data){
            this.data = data;
            this.left = null;
            this.right = null;
        }

    }

    public static void display(Node root){
        if(root==null){
            return;
        }

        System.out.print(root.data + " -> ");
        if(root.left!=null){ 
            System.out.print(root.left.data+" ");
        }
        else{
            System.out.print("Null ");

        }

        if(root.right!=null){ System.out.println(root.right.data);}
        else{
            System.out.println("Null");
        }

        display(root.left);
        display(root.right);
    }

    public static int size(Node root){
        if(root==null) return 0;

        return size(root.left)+size(root.right)+1;
    }

    public static int sum(Node root){
        if(root==null) return 0;

        return root.data+sum(root.left)+sum(root.right);
    }

    public static int max(Node root){
        if(root==null) return Integer.MIN_VALUE;

        return Math.max(root.data , Math.max(max(root.left), max(root.right)));
    }

    public static int min(Node root){
        if(root==null) return Integer.MAX_VALUE;

        return Math.min(root.data , Math.min(min(root.left), min(root.right)));
    }

    public static int height(Node root){
        if(root ==null) return 0;
        if(root.left==null && root.right==null) return 0; //for edge wise

        return 1 + Math.max(height(root.left), height(root.right));
    }

    public static void preorder(Node root){
        if(root==null) return;
        System.out.println(root.data);
        preorder(root.left);
        preorder(root.right);
    }

    public static void inorder(Node root){
        if(root==null) return;
        
        inorder(root.left);
        System.out.println(root.data);
        inorder(root.right);
    }

    public static void postorder(Node root){
        if(root==null) return;
        
        postorder(root.left);
        postorder(root.right);
        System.out.println(root.data);
    }

    public static void nth_level(Node root, int level){
        if(root!=null){
            if(level==1){
                System.out.println(root.data);
                return;
            }
            nth_level(root.left,level-1);
            nth_level(root.right,level-1);
        }
    }


    public static void bfs(Node root){
        
        Queue<Node> q =new LinkedList<>();
        if(root!=null){
            q.add(root);
            while(q.size()>0){
                Node temp = q.peek();
                if(temp.left!=null) q.add(temp.left);
                if(temp.right!=null) q.add(temp.right);
                System.out.print(temp.data+" ");
                q.remove();
            }
        }
    }

    public static void main(String[] args) {
        Node root = new Node(1);
        Node a = new Node(2);
        Node b = new Node(3);
        Node c = new Node(4);
        Node d = new Node(5);
        Node e = new Node(6);

        root.left = a;
        root.right =b;

        a.left = c;
        a.right =d;

        b.right =e;

        nth_level(root,2);
    }
}
