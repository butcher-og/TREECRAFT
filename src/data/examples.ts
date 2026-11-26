import { BuiltInExample } from '../types/treecraft';

export const BUILT_IN_EXAMPLES: BuiltInExample[] = [
  {
    id: 'valid-three-fragment',
    name: 'Example 1: Valid Three-Fragment Tree',
    category: 'valid',
    description: 'Classic 3-fragment reconstruction where T2 (root 3) merges with T1 (2) and T3 (5).',
    fragments: [
      { root: 2, left: 1, right: null },
      { root: 3, left: 2, right: 5 },
      { root: 5, left: 4, right: null },
    ],
  },
  {
    id: 'single-fragment',
    name: 'Example 2: Single Fragment',
    category: 'valid',
    description: 'Minimal valid case with a single 3-node BST fragment.',
    fragments: [{ root: 10, left: 5, right: 15 }],
  },
  {
    id: 'disconnected-fragments',
    name: 'Example 3: Disconnected Fragments',
    category: 'error',
    description: 'Two fragments with no linking leaf—triggers multiple main root / disconnection failure.',
    fragments: [
      { root: 10, left: 5, right: null },
      { root: 20, left: 15, right: null },
    ],
  },
  {
    id: 'invalid-bst-ordering',
    name: 'Example 4: Invalid BST Ordering',
    category: 'error',
    description: 'Fragments merge cleanly at node 5, but left child 12 violates BST ordering.',
    fragments: [
      { root: 10, left: 5, right: null },
      { root: 5, left: 12, right: null },
    ],
  },
  {
    id: 'multi-level-merge',
    name: 'Example 5: Multi-Level Merge (5 Fragments)',
    category: 'valid',
    description: 'Multi-pass reconstruction across 4 tree levels requiring deferred fragment matching.',
    fragments: [
      { root: 2, left: 1, right: null },
      { root: 4, left: 2, right: 6 },
      { root: 8, left: 4, right: 12 },
      { root: 12, left: 10, right: 14 },
      { root: 14, left: 13, right: 15 },
    ],
  },
  {
    id: 'multiple-main-roots',
    name: 'Example 6: Multiple Possible Main Roots',
    category: 'error',
    description: 'Three fragments where two roots (30 and 50) have zero incoming child references.',
    fragments: [
      { root: 30, left: 20, right: 40 },
      { root: 20, left: 10, right: null },
      { root: 50, left: 45, right: 60 },
    ],
  },
];

export const ORIGINAL_CPP_CODE = `#include <iostream>
#include <vector>
#include <climits>
using namespace std;
vector <vector<int>> frag ;
vector <int> root ;
struct node{
    int data;
    node* left;
    node* right;
};
node* createnode (int val){
    node* newnode = new node ;
    newnode->data = val;
    newnode->left = NULL;
    newnode->right = NULL;
    return newnode;
}
bool import (int n){ // to take the fragements as input 
    vector <int> temp ;
    int x;
    int id;
    for(int i =0;i<n;i++){
        cout << "Enter no of elements in fragment(At MAX : 3) in fragment :"<< i+1 << endl;
        cin >> x;
        if(x<1 || x>3){
            cout << "Formation of binary search tree is not possible(Each fragment should contain at most 3 elements!)"<< endl;
            return false ;
        }
        for(int j = 0;j<x;j++){
            cout << "Enter the element for fragment: " << i+1
            << " (Root->Left->Right): " << j+1 << endl;
            cin >> id;
            temp.push_back(id);
        }
        frag.push_back(temp);
        temp.clear();
    }
    return true;
}
int extractroot() { // this will extract all roots and will find the main root using count 
    root.clear();
    vector<int> count;
    vector<int> main;
    int c = 0;
    for(int i = 0; i < frag.size(); i++) {
        root.push_back(frag[i][0]);
    }
    for(int i = 0; i < frag.size(); i++) {
        c = 0;
        for(int j = 0; j < frag.size(); j++) {
            for(int k = 1; k < frag[j].size(); k++) {
                if(root[i] == frag[j][k]) {
                    c++;
                }
            }
        }
        count.push_back(c);
    }
    for(int i = 0; i < count.size(); i++) {
    if(count[i] > 1) {
        return -1;
    }
    if(count[i] == 0) {
        main.push_back(root[i]);
    }
}
    if(main.size() != 1) {
        cout << "Formation of binary tree is not possible!" << endl;
        return -1;
    }
    return main[0];// it will return main root
}
int mainfragement(int val){ // give main root here
    for(int i =0;i<frag.size();i++){
        if(frag[i][0] == val){
            cout << "Fragment T" << i+1 << " is the main fragment" << endl;
            return i;
        }
    }
    return -1;
}
node* createtree(int n){ // creates node and it will attach and that n will be the fragment number
    node* root = createnode(frag[n][0]);
      if(frag[n].size() > 1){
        root->left = createnode(frag[n][1]);
      }
    if(frag[n].size() > 2){
        root->right = createnode(frag[n][2]);
      }
    return root;
}
node* findLeaf(node* root, int val) {// finds leaf node and attaches to it
    if(root == NULL) {
        return NULL;
    }
    if(root->data == val && root->left == NULL && root->right == NULL) {
        return root;
    }
    node* leftResult = findLeaf(root->left, val);
    if(leftResult != NULL) {
        return leftResult;
    }
    return findLeaf(root->right, val);
}
void inorder(node* root) { // writes inorder to the tree
    if(root == NULL) {
        return;
    }
    inorder(root->left);
    cout << root->data << " ";
    inorder(root->right);
}
bool mergeFragments(node* tree, vector<bool>& used) {
    int remaining = frag.size() - 1;
    while(remaining > 0) {
        bool progress = false;
        for(int i = 0; i < frag.size(); i++) {
            if(used[i]) {
                continue;
            }
            node* temp = findLeaf(tree, frag[i][0]);
            if(temp != NULL) {
                if(frag[i].size() > 1) {//left
                    temp->left = createnode(frag[i][1]);
                }
                if(frag[i].size() > 2) {//right
                    temp->right = createnode(frag[i][2]);
                }
                used[i] = true;
                remaining--;
                progress = true;
                cout << "Fragment T" << i+1
                     << " merged successfully!" << endl;
            }
        }
        if(!progress) {
            return false;
        }
    }
    return true;
}
bool validateBST(node* root, long long minVal, long long maxVal) {
    if(root == NULL) {
        return true;
    }
    if(root->data <= minVal || root->data >= maxVal) {
        return false;
    }
    return validateBST(root->left, minVal, root->data) &&
           validateBST(root->right, root->data, maxVal);

}
int main() {
    int n;
    cout << "Enter number of fragments: ";
    cin >> n;
    if(n < 1 || n > 100) {
        cout << "Invalid number of fragments!" << endl;
        return 0;
    }
    if(!import(n)) {
        cout << "IMPOSSIBLE" << endl;
        return 0;
    }
    int mainRootID = extractroot();
    if(mainRootID == -1) {
        cout << "IMPOSSIBLE: No unique main root!" << endl;
        return 0;
    }
    int index = mainfragement(mainRootID);
    if(index == -1) {
        cout << "IMPOSSIBLE" << endl;
        return 0;
    }
    node* tree = createtree(index);
    vector<bool> used(n, false);
    used[index] = true;
    if(!mergeFragments(tree, used)) {
        cout << "IMPOSSIBLE: Disconnected or unused fragments!"
             << endl;
        return 0;
    }
    if(!validateBST(tree, LLONG_MIN, LLONG_MAX)) { //validating
        cout << "IMPOSSIBLE: BST ordering violation!"
             << endl;
        return 0;
    }
    // Step 7: Display result
    cout << "\\n========== RECOVERED STUDENT INDEX ==========" << endl;
    cout << "Merged Root: " << tree->data << endl;
    cout << "Inorder Traversal: ";
    inorder(tree);
    cout << "\\n=============================================" << endl;
    return 0;
}`;
